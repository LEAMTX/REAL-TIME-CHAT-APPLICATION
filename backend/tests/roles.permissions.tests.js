import request from "supertest";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import app from "../app.js";

import User from "../src/models/User.js";
import Server from "../src/models/server.js";
import Membership from "../src/models/Membership.js";
import Invite from "../src/models/Invite.js";

function makeJwt(userId) {
  return jwt.sign({ userId: String(userId) }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function cookieFor(userId) {
  const token = makeJwt(userId);
  return `jwt=${token}`;
}

describe("Roles permissions (OWNER / ADMIN / MEMBER)", () => {
  let owner;
  let admin;
  let member;
  let server;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);

    await Promise.all([
      User.deleteMany({}),
      Server.deleteMany({}),
      Membership.deleteMany({}),
      Invite.deleteMany({}),
    ]);

    owner = await User.create({
      email: "owner@test.com",
      fullName: "Owner",
      password: "HASH_ICI",
      profilePic: "",
    });

    admin = await User.create({
      email: "admin@test.com",
      fullName: "Admin",
      password: "HASH_ICI",
      profilePic: "",
    });

    member = await User.create({
      email: "member@test.com",
      fullName: "Member",
      password: "HASH_ICI",
      profilePic: "",
    });

    server = await Server.create({
      name: "Role Test Server",
      ownerId: owner._id,
    });

    await Membership.create({ serverId: server._id, userId: owner._id, role: "OWNER" });
    await Membership.create({ serverId: server._id, userId: admin._id, role: "ADMIN" });
    await Membership.create({ serverId: server._id, userId: member._id, role: "MEMBER" });
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  test("MEMBER cannot create invite (403)", async () => {
    const res = await request(app)
      .post(`/api/servers/${server._id}/invites`)
      .set("Cookie", [cookieFor(member._id)])
      .send({});

    expect(res.statusCode).toBe(403);
  });

  test("ADMIN can create invite (201) and returns code", async () => {
    const res = await request(app)
      .post(`/api/servers/${server._id}/invites`)
      .set("Cookie", [cookieFor(admin._id)])
      .send({});

    expect(res.statusCode).toBe(201);
    expect(typeof res.body?.code).toBe("string");
    expect(res.body.code.length).toBeGreaterThanOrEqual(6);
  });

  test("MEMBER cannot delete server (403)", async () => {
    const res = await request(app)
      .delete(`/api/servers/${server._id}`)
      .set("Cookie", [cookieFor(member._id)]);

    expect(res.statusCode).toBe(403);
  });

  test("ADMIN cannot delete server (403)", async () => {
    const res = await request(app)
      .delete(`/api/servers/${server._id}`)
      .set("Cookie", [cookieFor(admin._id)]);

    expect(res.statusCode).toBe(403);
  });

  test("OWNER cannot leave own server (409)", async () => {
    const res = await request(app)
      .delete(`/api/servers/${server._id}/leave`)
      .set("Cookie", [cookieFor(owner._id)]);

    expect(res.statusCode).toBe(409);
  });

  test("OWNER can change MEMBER role to ADMIN (200)", async () => {
    const res = await request(app)
      .put(`/api/servers/${server._id}/members/${member._id}`)
      .set("Cookie", [cookieFor(owner._id)])
      .send({ role: "ADMIN" });

    expect(res.statusCode).toBe(200);
    expect(res.body?.ok).toBe(true);

    const updated = await Membership.findOne({ serverId: server._id, userId: member._id });
    expect(updated.role).toBe("ADMIN");
  });

  test("OWNER can transfer ownership to admin, old owner becomes ADMIN (200)", async () => {
    const res = await request(app)
      .post(`/api/servers/${server._id}/transfer-ownership`)
      .set("Cookie", [cookieFor(owner._id)])
      .send({ newOwnerId: String(admin._id) });

    expect(res.statusCode).toBe(200);
    expect(res.body?.ok).toBe(true);

    const serverReload = await Server.findById(server._id);
    expect(String(serverReload.ownerId)).toBe(String(admin._id));

    const oldOwnerMembership = await Membership.findOne({ serverId: server._id, userId: owner._id });
    const newOwnerMembership = await Membership.findOne({ serverId: server._id, userId: admin._id });

    expect(oldOwnerMembership.role).toBe("ADMIN");
    expect(newOwnerMembership.role).toBe("OWNER");
  });

  test("New OWNER can delete server (204)", async () => {
    const res = await request(app)
      .delete(`/api/servers/${server._id}`)
      .set("Cookie", [cookieFor(admin._id)]);

    expect(res.statusCode).toBe(204);
  });
});