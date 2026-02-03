import jwt from "jsonwebtoken";
import User from "../src/models/User.js";
import { ENV } from "../src/lib/env.js";

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.cookies.jwt; //check token 
    if ( typeof token !== "string") return res.status(401).json({ message: "Unauthorized - No token provided" });
//token is valid or not
    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    if (!decoded) return res.status(401).json({ message: "Unauthorized - Invalid token" });
//check if the user is in the database with the user id
    const user = await User.findById(decoded.userId).select("-password"); //select everithing without the password
    if (!user) return res.status(404).json({ message: "User not found" });
//if the user is authentificated add this user in the next function
    req.user = user; //use this user in this next function
    next(); // call the next fonction updateprofile
  } catch (error) {
    console.log("Error in protectRoute middleware:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};