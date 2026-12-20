import express from "express";
import { check } from "./lib.js";
import { userRoute, session,requireUser,limit } from "./routes/userRoute.js";
import {id} from './lib.js'
import { residencyRoute } from "./routes/residencyRoute.js";
import { tours } from "./routes/tours.js";

export function createApp(db) {
  const app = express();
  app.disable("x-powered-by");
  if (process.env.VERCEL) app.set("trust proxy", 1);
  app.use((req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    res.set("X-Content-Type-Options", "nosniff");
    if (!["GET", "HEAD"].includes(req.method)) {
      check(
        !req.get("Origin") ||
          [
            "https://hoymz-estate-corp-black.vercel.app",
            "https://hoymz-estate-corp-rafiulrifats-projects.vercel.app",
            ...(!process.env.VERCEL
              ? ["http://localhost:5173", "http://127.0.0.1:5173"]
              : []),
          ].includes(req.get("Origin")),
        "Origin denied.",
        403,
      );
      check(req.is("application/json"), "Send JSON.", 415);
    }
    check(db, "Member services are temporarily offline.", 503);
    req.db = db;
    next();
  });
  app.use('/api/photos',express.json({limit:'460kb'}))
  app.use(express.json({ limit: "16kb" }));
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD")
      check(req.body && !Array.isArray(req.body));
    next();
  });
  app.get("/api/health", async (req, res) => {
    await db.$runCommandRaw({ ping: 1 });
    res.json({ ok: true });
  });
  app.use("/api", session);
  app.post('/api/photos',requireUser,async(req,res)=>{
    await limit(req,'image:'+req.account,10)
    await limit(req,'uploads:'+req.ip,30)
    const value=req.body.image
    check(typeof value==='string'&&value.startsWith('data:image/webp;base64,'),'Use a WebP image.')
    const bytes=Buffer.from(value.slice(23),'base64')
    check(bytes.length<=340000&&bytes.length>24&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP','Invalid or oversized photo. Choose a smaller image.')
    const photo=await db.photo.create({data:{owner:req.account,bytes},select:{id:true}})
    res.status(201).json({url:'/api/photos/'+photo.id})
  })
  app.get('/api/photos/:id',async(req,res)=>{
    const photo=await db.photo.findUnique({where:{id:id(req.params.id)}})
    check(photo,'Photo unavailable',404)
    res.set('Content-Security-Policy',"default-src 'none'").type('image/webp').send(Buffer.from(photo.bytes))
  })
  app.use("/api/user", userRoute);
  app.use("/api/residency", residencyRoute);
  app.use("/api/tours", tours);
  app.use((req, res) => res.status(404).json({ message: "Not found." }));
  app.use((err, req, res, next) => {
    if (err.publicStatus)
      return res.status(err.publicStatus).json({ message: err.message });
    if (err.code === "P2028" && req.originalUrl.startsWith("/api/tours"))
      return res
        .status(409)
        .json({
          message:
            "The booking changed or timed out. Refresh your tours before retrying.",
        });
    if (err.code === "P2002" || err.code === "P2034")
      return res
        .status(409)
        .json({
          message: req.originalUrl.startsWith("/api/user/register")
            ? "That username is taken."
            : "This slot or home is already booked. Check your tours or choose another time.",
        });
    if (err.status >= 400 && err.status < 500)
      return res
        .status(err.status)
        .json({ message: "Request could not be processed." });
    console.error("API error", err.code || err.name);
    res
      .status(503)
      .json({ message: "Member services are temporarily offline." });
  });
  return app;
}
