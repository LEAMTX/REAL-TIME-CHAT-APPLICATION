//const express = require('express');
import express from "express";
// import dotenv from "dotenv";
import { ENV } from "./lib/env.js";
import cookieParser from "cookie-parser";

import path from "path"
import authRoutes from "./routes/auth.routes.js";
import messageRoutes from "./routes/message.route.js"
import { connectDB } from "./lib/db.js";
import cors from "cors";
// dotenv.config();
console.log("MONGODB_URI =", ENV.MONGODB_URI);

const app = express();
const __dirname = path.resolve()
//console.log le .env
const PORT = ENV.PORT || 3000 ;  //si port undifined force 3000


// Augmente la limite pour éviter erreur 413 Payload Too Large
app.use(express.json({ limit: "10mb" })) //req.body sigin informations from auth.controller 
app.use(express.urlencoded({ extended: true, limit: "10mb" }));


// CORS accepter localhost:5173 + ENV.CLIENT_URL
app.use(cors({
    origin: [ENV.CLIENT_URL, "http://localhost:5173"].filter(Boolean),
    credentials:true
})); // credentials allow frontend to send cookies to the backend 


app.use(cookieParser())


// GET SERT À. TESTER IL FAUDRA TOUT PASCULER EN POST APRES
app.use("/api/auth", authRoutes); //important pour les post plus tard 
app.use("/api/messages", messageRoutes); //important pour les post plus tard 

//make ready for deployement 
if (ENV.NODE_ENV ==="production") {
    app.use(express.static(path.join(__dirname, "../frontend/dist"))); // take the dist folder under the frontend and make it are static assets if we are in production

    // any other api routes will like to serve index.html file
    app.get("*", (req, res) => res.sendFile(path.join(__dirname, "../frontend","dist","index.html")));
}

app.listen(PORT,() => {
console.log("Server running on port :" + PORT);
connectDB();
}); //s'actualise avec le package nodemon l'affichage dans le terminal 
