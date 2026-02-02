import mongoose from "mongoose";
import { ENV } from "./env.js";

export const connectDB = async () => {
  try {
    if (!ENV.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in environment variables");
    }

    const connect = await mongoose.connect(ENV.MONGODB_URI);
    console.log("MONGODB CONNECTED:", connect.connection.host);

  } catch (error) {
    console.error("error connection to mongodb", error);
    process.exit(1);
  }
};
