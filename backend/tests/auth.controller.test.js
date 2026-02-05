import { signup, login, logout, updateProfile } 
from "../src/controller/auth.controller.js";

import User from "../src/models/User.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../src/lib/utils.js";
import { sendWelcomeEmail } from "../src/emails/emailHandlers.js";
import cloudinary from "../src/lib/cloudinary.js";

jest.mock("../src/models/User.js");
jest.mock("bcryptjs");
jest.mock("../src/lib/utils.js");
jest.mock("../src/emails/emailHandlers.js");
jest.mock("../src/lib/cloudinary.js");


const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn();
  res.cookie = jest.fn();
  return res;
};

describe("Auth Controller - signup", () => {

  test("should return 400 if fields missinge", async () => {
    const req = { body: { email: "test@test.com" } };
    const res = mockResponse();

    await signup(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "All fields are required"
    });
  });

  test("should return 400 if email exists", async () => {
    User.findOne.mockResolvedValue({ email: "test@test.com" });

    const req = {
      body: {
        fullName: "John",
        email: "test@test.com",
        password: "123456"
      }
    };

    const res = mockResponse();

    await signup(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Email already exists"
    });
  });

  test("should create user successfully", async () => {
    User.findOne.mockResolvedValue(null);

    bcrypt.genSalt.mockResolvedValue("salt");
    bcrypt.hash.mockResolvedValue("hashedPassword");

    const saveMock = jest.fn().mockResolvedValue({
      _id: "userId",
      fullName: "John",
      email: "john@test.com",
      profilePic: ""
    });

    User.mockImplementation(() => ({
      save: saveMock
    }));

    const req = {
      body: {
        fullName: "John",
        email: "john@test.com",
        password: "123456"
      }
    };

    const res = mockResponse();

    await signup(req, res);

    expect(generateToken).toHaveBeenCalled();
    expect(sendWelcomeEmail).toHaveBeenCalled();

    expect(res.status).toHaveBeenCalledWith(201);
  });

});

describe("Auth Controller - login", () => {

  test("should return 400 if user not found", async () => {
    User.findOne.mockResolvedValue(null);

    const req = {
      body: {
        email: "test@test.com",
        password: "123456"
      }
    };

    const res = mockResponse();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("should login successfully", async () => {
    User.findOne.mockResolvedValue({
      _id: "userId",
      email: "test@test.com",
      password: "hashedPassword",
      fullName: "John",
      profilePic: ""
    });

    bcrypt.compare.mockResolvedValue(true);

    const req = {
      body: {
        email: "test@test.com",
        password: "123456"
      }
    };

    const res = mockResponse();

    await login(req, res);

    expect(generateToken).toHaveBeenCalledWith("userId", res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

});

describe("Auth Controller - logout", () => {

  test("should clear cookie", () => {
    const res = mockResponse();

    logout({}, res);

    expect(res.cookie).toHaveBeenCalledWith("jwt", "", { maxAge: 0 });
    expect(res.status).toHaveBeenCalledWith(200);
  });

});

describe("Auth Controller - updateProfile", () => {

  test("should update profile picture", async () => {
    cloudinary.uploader = {
      upload: jest.fn().mockResolvedValue({
        secure_url: "http://image.com/pic.jpg"
      })
    };

    User.findByIdAndUpdate.mockResolvedValue({
      profilePic: "http://image.com/pic.jpg"
    });

    const req = {
      body: { profilePic: "base64" },
      user: { _id: "userId" }
    };

    const res = mockResponse();

    await updateProfile(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

});
