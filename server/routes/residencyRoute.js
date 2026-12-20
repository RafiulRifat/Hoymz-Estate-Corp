import { Router } from "express";
import { IANAZone } from "luxon";
import { requireUser, limit } from "./userRoute.js";
import { allowed, check, string, visible, id } from "../lib.js";

function number(n, min, max) {
  check(
    Number.isInteger(n) && n >= min && n <= max,
    "Check the price, floor area and room counts.",
  );
  return n;
}
function listing(raw) {
  const { zone, images } = raw;
  const { lat = null, lng = null } = raw;
  check(
    (lat === null && lng === null) ||
      (Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        Math.abs(lat) <= 85 &&
        Math.abs(lng) <= 180),
    "Enter both map coordinates or leave them blank.",
  );
  check(
    typeof zone === "string" && IANAZone.isValidZone(zone),
    "Select a time zone.",
  );
  check(
    Array.isArray(images) && images.length > 0 && images.length <= 5,
    "Include 1–5 image URLs.",
  );
  for (const src of images) {
    check(
      typeof src === "string" &&
        src.length < 1050 &&
        (/^\/api\/photos\/[a-f0-9]{24}$/.test(src) || /^\/homes\/\d+\.webp$/.test(src) ||
          /^https:\/\/(images\.unsplash\.com|res\.cloudinary\.com|images\.pexels\.com)\//.test(
            src,
          )),
      "Use Cloudinary, Pexels or Unsplash image URLs.",
    );
  }
  return {
    lat,
    lng,
    title: string(raw.title, 75, 3),
    description: string(raw.description, 1200, 15),
    city: string(raw.city, 60),
    country: string(raw.country, 60),
    address: string(raw.address, 100),
    price: number(raw.price, 1, 1000000000),
    area: number(raw.area, 10, 1000000),
    beds: number(raw.beds, 0, 50),
    baths: number(raw.baths, 1, 50),
    parking: number(raw.parking, 0, 50),
    kind: allowed(raw.kind, ["Apartment", "House", "Villa", "Townhouse"]),
    deal: allowed(raw.deal, ["buy", "rent"]),
    images,
    zone,
  };
}
export const residencyRoute = Router();
residencyRoute.get("/allresd", async (req, res) => {
  const list = await req.db.residency.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
    take: 500,
  });
  res.json(list.map((h) => visible(h, req.account)));
});
residencyRoute.get("/mine", requireUser, async (req, res) => {
  const list = await req.db.residency.findMany({
    where: { owner: req.account },
    orderBy: { createdAt: "desc" },
  });
  res.json(list.map((h) => visible(h, req.account)));
});
residencyRoute.get("/:id", async (req, res) => {
  const home = await req.db.residency.findUnique({
    where: { id: id(req.params.id) },
  });
  check(
    home && (home.active || home.owner === req.account),
    "Home unavailable",
    404,
  );
  res.json(visible(home, req.account));
});
residencyRoute.post("/create", requireUser, async (req, res) => {
  await limit(req, "post:" + req.account, 10);
  const data = listing(req.body);
  const home = await req.db.residency.create({
    data: { ...data, owner: req.account },
  });
  res.status(201).json(visible(home, req.account));
});
residencyRoute.patch("/:id", requireUser, async (req, res) => {
  const key = id(req.params.id);
  const data =
    typeof req.body.active === "boolean"
      ? { active: req.body.active }
      : listing(req.body);
  const home = await req.db.$transaction(async (tx) => {
    const found = await tx.residency.findUnique({ where: { id: key } });
    check(found?.owner === req.account, "Listing unavailable", 404);
    check(
      !data.zone || data.zone === found.zone,
      "The original time zone must be retained.",
    );
    return tx.residency.update({ where: { id: key }, data });
  });
  res.json(visible(home, req.account));
});
