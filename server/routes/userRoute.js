import { Router } from "express";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { check } from "../lib.js";
import jwtCheck from "../config/auth0Config.js";
const hash = (s) => createHash("sha256").update(s).digest("hex");
const token = () => randomBytes(32).toString("hex");
const derive = (input, salt) =>
  promisify(scrypt)(input, salt, 64, {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 * 1024,
  });
export const requireUser = (req, res, next) => {
  check(req.account, "Please sign in first.", 401);
  next();
};

export async function session(req, res, next) {
  const raw = req.headers.cookie?.match(
    /(?:^|; *)homyz=([a-f0-9]{64})(?:;|$)/,
  )?.[1];
  if (raw) {
    req.session = hash(raw);
    const s = await req.db.session.findUnique({ where: { id: req.session } });
    if (s && s.until > new Date()) req.account = s.user;
  }
  next();
}
export async function limit(req, key, max) {
  const now = Date.now(),
    window = 600000;
  const id = hash(key + "|" + Math.floor(now / window));
  const record = await req.db.attempt.upsert({
    where: { id },
    create: { id, count: 1, until: new Date(now + window) },
    update: { count: { increment: 1 } },
  });
  check(
    record.count <= max,
    "Too many attempts. Try again in ten minutes.",
    429,
  );
  if (record.count === 1) {
    await req.db.attempt.deleteMany({ where: { until: { lt: new Date() } } });
    await req.db.session.deleteMany({ where: { until: { lt: new Date() } } });
  }
}
const publicProfile = ({ id, saved, searches }) => ({
  username: id.startsWith("auth:") ? "Auth0 member" : id,
  saved,
  searches,
});
const sessionCookie = {
  httpOnly: true,
  sameSite: "lax",
  secure: !!process.env.VERCEL || process.env.NODE_ENV === "production",
  path: "/api",
};
async function signIn(req, res, account) {
  const key = token(),
    maxAge = 7 * 86400000;
  await req.db.session.create({
    data: {
      id: hash(key),
      user: account.id,
      until: new Date(Date.now() + maxAge),
    },
  });
  res.cookie("homyz", key, { ...sessionCookie, maxAge });
  res.json(publicProfile(account));
}
export const userRoute = Router();
userRoute.get("/me", async (req, res) => {
  if (!req.account) return res.json(null);
  const user = await req.db.user.findUnique({ where: { id: req.account } });
  res.json(user ? publicProfile(user) : null);
});
userRoute.post(["/register", "/login"], async (req, res) => {
  const { username, password } = req.body;
  check(
    typeof username === "string" && /^[a-zA-Z0-9_]{3,24}$/.test(username),
    "Use 3–24 letters, numbers or underscores.",
  );
  check(
    typeof password === "string" &&
      password.length >= 10 &&
      password.length <= 128,
    "Use a password with 10–128 characters.",
  );
  const id = username.toLowerCase();
  await limit(req, "auth:" + req.ip, 35);
  await limit(req, "account:" + id, 12);
  if (req.path === "/register") {
    const salt = token();
    const passwordHash =
      salt + ":" + (await derive(password, salt)).toString("hex");
    const user = await req.db.user.create({
      data: { id, password: passwordHash, saved: [], searches: [] },
    });
    return signIn(req, res, user);
  }
  const user = await req.db.user.findUnique({ where: { id } });
  const [salt, expected] = (
    user?.password || token() + ":" + token() + token()
  ).split(":");
  check(
    timingSafeEqual(
      await derive(password, salt),
      Buffer.from(expected, "hex"),
    ) && user,
    "Incorrect username or password.",
    401,
  );
  return signIn(req, res, user);
});
if (process.env.ENABLE_AUTH0 === "true")
  userRoute.post("/auth0", jwtCheck, async (req, res) => {
    const id = "auth:" + hash(req.auth.payload.sub);
    const user = await req.db.user.upsert({
      where: { id },
      create: { id, saved: [], searches: [] },
      update: {},
    });
    return signIn(req, res, user);
  });
userRoute.post("/logout", async (req, res) => {
  if (req.session)
    await req.db.session.deleteMany({ where: { id: req.session } });
  res.clearCookie("homyz", sessionCookie).json(null);
});
userRoute.put("/saved", requireUser, async (req, res) => {
  const { saved, searches } = req.body;
  check(
    Array.isArray(saved) &&
      saved.length <= 200 &&
      saved.every((x) => typeof x === "string" && /^[a-z0-9-]{1,32}$/.test(x)),
  );
  check(
    Array.isArray(searches) &&
      searches.length <= 30 &&
      searches.every(
        (x) => typeof x === "string" && x.length <= 600 && x.startsWith("?"),
      ),
  );
  const updated = await req.db.user.update({
    where: { id: req.account },
    data: { saved: [...new Set(saved)], searches: [...new Set(searches)] },
  });
  res.json(publicProfile(updated));
});
