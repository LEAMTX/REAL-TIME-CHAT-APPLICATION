import request from "supertest";
import express from "express";
import messageRouter from "../src/routes/message.route.js";

jest.mock("../middlewear/auth.middleware.js", () => ({
  protectRoute: (req, res, next) => next(),
}));

jest.mock("../middlewear/arcjet.middleware.js", () => ({
  arcjetProtection: (req, res, next) => next(),
}));

jest.mock("../src/controller/message.controller.js", () => ({
  getAllContacts: (req, res) => res.status(200).json({ msg: "All contacts" }),
  getChatPartners: (req, res) => res.status(200).json({ msg: "Chat partners" }),
  getMessagesByUserId: (req, res) => res.status(200).json({ msg: `Messages for ${req.params.id}` }),
  sendMessage: (req, res) => res.status(201).json({ msg: `Message sent to ${req.params.id}` }),
}));

const app = express();
app.use(express.json());
app.use("/messages", messageRouter);

describe("Message Routes", () => {
  it("GET /messages/contacts should return all contacts", async () => {
    const res = await request(app).get("/messages/contacts");
    expect(res.statusCode).toBe(200);
    expect(res.body.msg).toBe("All contacts");
  });

  it("GET /messages/chats should return chat partners", async () => {
    const res = await request(app).get("/messages/chats");
    expect(res.statusCode).toBe(200);
    expect(res.body.msg).toBe("Chat partners");
  });

  it("GET /messages/:id should return messages for a user", async () => {
    const userId = "123";
    const res = await request(app).get(`/messages/${userId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.msg).toBe(`Messages for ${userId}`);
  });

  it("POST /messages/send/:id should send a message", async () => {
    const userId = "123";
    const res = await request(app).post(`/messages/send/${userId}`).send({ text: "Hello" });
    expect(res.statusCode).toBe(201);
    expect(res.body.msg).toBe(`Message sent to ${userId}`);
  });
});
