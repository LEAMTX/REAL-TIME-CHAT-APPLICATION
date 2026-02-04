import mongoose from "mongoose";
import dotenv from "dotenv";

import User from "../src/models/User.js";
import Message from "../src/models/message.js";

dotenv.config({ path: "../.env" });

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connecté");

    const users = await User.insertMany([
      {
        email: "alice@test.com",
        fullName: "Alice Martin",
        password: "password123",
        profilePic: "",
      },
      {
        email: "bob@test.com",
        fullName: "Bob Dupont",
        password: "password123",
        profilePic: "",
      },
      {
        email: "charlie@test.com",
        fullName: "Charlie Durand",
        password: "password123",
        profilePic: "",
      },
      {
        email: "diana@test.com",
        fullName: "Diana Leroye",
        password: "password123",
        profilePic: "",
      },
    ]);

    console.log("Utilisateurs créés");

    await Message.insertMany([
      {
        senderId: users[0]._id,
        receiverId: users[1]._id,
        text: "Salut Bob",
      },
      {
        senderId: users[1]._id,
        receiverId: users[0]._id,
        text: "Salut Alice !",
      },
      {
        senderId: users[2]._id,
        receiverId: users[3]._id,
        text: "Hello Diana",
      },
    ]);

    console.log("Messages créés");

    await mongoose.disconnect();
  } catch (error) {
    console.error(error);
  }
}

seedDatabase();
