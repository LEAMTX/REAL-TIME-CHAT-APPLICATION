//const express = require('express');
import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";
dotenv.config();
const app = express();
//console.log le .env
const PORT = process.env.PORT || 3000 ;  //si port undifined force 3000
// GET SERT À. TESTER IL FAUDRA TOUT PASCULER EN POST APRES
    app.use("/api/auth", authRoutes);

    app.listen(PORT,() => console.log("Server running on port :" + PORT)); //s'actualise avec le package nodemon l'affichage dans le terminal 

