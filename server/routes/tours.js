import { Router } from "express";
import { DateTime } from "luxon";
import { requireUser, limit } from "./userRoute.js";
import { check, allowed, string, id, visible } from "../lib.js";

export const tours = Router();
const open = ["Requested", "Confirmed"];
function details(home, body) {
  const time = allowed(body.time, [
    "09:00",
    "11:00",
    "14:00",
    "16:00",
    "18:00",
  ]);
  const date = string(body.date, 10);
  const when = DateTime.fromISO(date + "T" + time, { zone: home.zone });
  const hours = when.diffNow("hours").hours;
  check(
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      when.isValid &&
      hours > 0 &&
      hours < 24 * 91,
    "Choose a future time within 90 days.",
  );
  return {
    date,
    time,
    start: when.toJSDate(),
    mode: allowed(body.mode, ["In person", "Video"]),
    note: string(body.note ?? "", 500, 0),
  };
}
async function claim(tx, t) {
  const ids = [
    "home:" + t.homeId + ":" + t.start.toISOString(),
    "visitor:" + t.guest + ":" + t.homeId,
    "schedule:" + t.guest + ":" + t.start.toISOString(),
  ];
  await tx.claim.deleteMany({
    where: { id: { in: ids }, until: { lte: new Date() } },
  });
  for (const key of ids)
    await tx.claim.create({ data: { id: key, tourId: t.id, until: t.start } });
}
tours.get("/busy/:id", async (req, res) => {
  const busy = await req.db.tour.findMany({
    where: {
      homeId: id(req.params.id),
      status: { in: open },
      start: { gt: new Date() },
    },
    select: { date: true, time: true },
  });
  res.json(busy);
});
tours.use(requireUser);
tours.get("/", async (req, res) => {
  const own = req.account;
  const rows = await req.db.tour.findMany({
    where: { OR: [{ guest: own }, { host: own }] },
    orderBy: { start: "asc" },
  });
  const homes = await req.db.residency.findMany({
    where: { id: { in: [...new Set(rows.map((r) => r.homeId))] } },
  });
  const byId = new Map(homes.map((h) => [h.id, visible(h, own)]));
  res.json(
    rows.map(({ host, guest, ...row }) => ({
      ...row,
      hosting: host === own,
      home: byId.get(row.homeId),
    })),
  );
});
tours.post("/", async (req, res) => {
  const homeId = id(req.body.homeId);
  await limit(req, "tour:" + req.account, 20);
  await req.db.$transaction(async (tx) => {
    const home = await tx.residency.findUnique({ where: { id: homeId } });
    check(home?.active, "Listing unavailable", 404);
    check(home.owner !== req.account, "You manage this home.");
    const data = {
      ...details(home, req.body),
      homeId,
      host: home.owner,
      guest: req.account,
    };
    const t = await tx.tour.create({ data });
    await claim(tx, t);
  });
  res.status(201).json({ status: "Requested" });
});
tours.patch("/:id", async (req, res) => {
  const key = id(req.params.id);
  await req.db.$transaction(async (tx) => {
    const row = await tx.tour.findUnique({ where: { id: key } });
    check(
      row && [row.host, row.guest].includes(req.account),
      "No such tour",
      404,
    );
    check(
      row.revision === req.body.revision &&
        open.includes(row.status) &&
        row.start > new Date(),
      "Tour has changed. Refresh and try again.",
      409,
    );
    const hosting = row.host === req.account;
    const status = allowed(
      req.body.status,
      hosting
        ? ["Confirmed", "Declined", "Cancelled"]
        : ["Requested", "Cancelled"],
    );
    check(
      !hosting || row.status === "Requested" || status === "Cancelled",
      "This request was already reviewed.",
      409,
    );
    const change = { status, revision: { increment: 1 } };
    if (hosting) change.response = string(req.body.response ?? "", 500, 0);
    if (status !== "Confirmed")
      await tx.claim.deleteMany({ where: { tourId: key } });
    if (status === "Requested") {
      const home = await tx.residency.findUnique({ where: { id: row.homeId } });
      check(home?.active, "This listing is paused.", 409);
      Object.assign(change, details(home, req.body), { response: "" });
      await claim(tx, { ...row, ...change });
    }
    await tx.tour.update({ where: { id: key }, data: change });
  });
  res.json({ ok: true });
});
