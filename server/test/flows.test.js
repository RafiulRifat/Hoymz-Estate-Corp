import test from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import request from "supertest";
import { randomBytes } from "node:crypto";
import { connect } from "../config/prismaConfig.js";
import { createApp } from "../app.js";

test("member API fails closed without a database", async () => {
  await request(createApp(null)).get("/api/user/me").expect(503);
});
test(
  "owner, visitor and competing visitor on a real MongoDB replica",
  { timeout: 120000 },
  async (t) => {
    const m = await MongoMemoryReplSet.create({
      binary: { version: "7.0.24" },
      replSet: { count: 1 },
    });
    const db = connect(m.getUri("homyz_test"));
    t.after(async () => {
      await db.$disconnect();
      await m.stop();
    });
    const app = createApp(db);
    const owner = request.agent(app),
      visitor = request.agent(app),
      another = request.agent(app);
    const password = randomBytes(16).toString("hex");
    await owner.get("/api/health").expect(200);
    await owner.get("/api/tours").expect(401);
    await owner.post("/api/user/allBookings").send({}).expect(404);
    await owner
      .post("/api/user/login")
      .set("Origin", "https://example.org")
      .send({})
      .expect(403);
    for (const [agent, username] of [
      [owner, "owner"],
      [visitor, "visitor"],
      [another, "another"],
    ]) {
      await agent
        .post("/api/user/register")
        .send({ username, password })
        .expect(200);
    }
    const input = {
      title: "Bayview",
      kind: "Apartment",
      deal: "buy",
      country: "Bangladesh",
      city: "Dhaka",
      address: "Gulshan",
      zone: "Asia/Dhaka",
      description: "One bedroom near the lake.",
      images: ["/homes/3.webp"],
      beds: 1,
      baths: 1,
      price: 90000,
      area: 640,
      parking: 1,
    };
    await owner
      .post("/api/residency/create")
      .send({ ...input, price: -15 })
      .expect(400);
    const { body: home } = await owner
      .post("/api/residency/create")
      .send(input)
      .expect(201);
    assert.equal(home.mine, true);
    const base = "/api/residency/" + home.id;
    const pub = await visitor.get(base).expect(200);
    assert.equal(pub.body.owner, undefined);
    await another.patch(base).send({ active: false }).expect(404);
    await visitor
      .put("/api/user/saved")
      .send({ saved: [home.id], searches: ["?deal=buy"] })
      .expect(200);
    const logout = await visitor.post("/api/user/logout").send({}).expect(200);
    const cleared = logout.headers["set-cookie"][0];
    assert.match(cleared, /^homyz=;/);
    assert.match(cleared, /Path=\/api/);
    assert.match(cleared, /HttpOnly/);
    assert.match(cleared, /SameSite=Lax/);
    await visitor.get("/api/tours").expect(401);
    await visitor
      .post("/api/user/login")
      .send({ username: "visitor", password })
      .expect(200);
    assert.deepEqual((await visitor.get("/api/user/me")).body.saved, [home.id]);
    assert.equal((await owner.get("/api/user/me")).body.saved.length, 0);
    const date = new Date(Date.now() + 172800000).toISOString().slice(0, 10);
    const req = {
      homeId: home.id,
      time: "14:00",
      date,
      mode: "Video",
      note: "Tour please",
    };
    await visitor
      .post("/api/tours")
      .send({ ...req, date: "2020-01-01" })
      .expect(400);
    await owner.post("/api/tours").send(req).expect(400);
    const pair = await Promise.all(
      [visitor, another].map((agent) => agent.post("/api/tours").send(req)),
    );
    assert.deepEqual(pair.map((x) => x.status).sort(), [201, 409]);
    const guest = pair[0].status === 201 ? visitor : another,
      other = guest === visitor ? another : visitor;
    const item = (await owner.get("/api/tours").expect(200)).body[0];
    assert.equal(item.hosting, true);
    assert.equal(item.start, date + "T08:00:00.000Z");
    const endpoint = "/api/tours/" + item.id;
    await other
      .patch(endpoint)
      .send({ revision: 1, status: "Cancelled" })
      .expect(404);
    await guest
      .patch(endpoint)
      .send({ revision: 1, status: "Confirmed" })
      .expect(400);
    await owner
      .patch(endpoint)
      .send({ revision: 1, status: "Confirmed", response: "Yes" })
      .expect(200);
    await guest
      .patch(endpoint)
      .send({ ...req, time: "16:00", status: "Requested", revision: 2 })
      .expect(200);
    await owner
      .patch(endpoint)
      .send({ revision: 2, status: "Confirmed" })
      .expect(409);
    await other.post("/api/tours").send(req).expect(201);
    await guest
      .patch(endpoint)
      .send({ ...req, status: "Requested", revision: 3 })
      .expect(409);
    assert.equal((await guest.get("/api/tours")).body[0].time, "16:00");
    await guest
      .patch(endpoint)
      .send({ revision: 3, status: "Cancelled" })
      .expect(200);
    await owner.patch(base).send({ active: false }).expect(200);
    assert.equal((await other.get("/api/residency/allresd")).body.length, 0);
    await guest.post("/api/tours").send(req).expect(404);
  },
);
