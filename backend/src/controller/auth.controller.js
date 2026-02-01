import { generateToken } from "../lib/utils.js";
import User from "../models/User.js" ;//import l'object de type user ( contenant un username, picture profil, mdp)
import bcrypt from "bcryptjs";

export const signup = async (req, res) => { 
    const { fullName, email, password} = req.body;
    try {
         //provide if they put a valable email, with some rules
    if  (!fullName || !email || !password) {
        return res.status(400).json({ message : "All fields are required please"})
    }

    if (password.length < 6) {
        return res.status(400).json({message: " password must be at least 6 characters please "})
        }
//check if the email is valid : REGEX
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) 
        return res.status (400).json({ messages: "invalid email format"});
    //if a user already exist 
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    
    // then hash the passworld
    const salt= await bcrypt.genSalt(10) 
    const hashedPassword = await bcrypt.hash(password,salt)

   

    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
    });

    generateToken(newUser._id, res);
    await newUser.save();

    return res.status(201).json({
      _id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      profilePic: newUser.profilePic,
    });
  } catch (error) {
    console.error("Error in signup controller:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};