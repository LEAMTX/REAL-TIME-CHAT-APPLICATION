import express from "express";

const router = express.Router();

app.get("/api/auth/signup", (req, res) => { 
    res.send("Signup endpoint ");
    res.status(200).json({
    message: "Login endpoint reached",
    description: "This endpoint will authenticate a user and return a token"
});
});

app.get("/api/auth/login", (req, res) => { 
    res.send("Login endpoint");
    res.status(200).json({
    message: "Login endpoint reached",
    description: "This endpoint will authenticate a user and return a token"
});
    
});

app.get("/api/auth/logout", (req, res) => { 
    res.send("Logout endpoint");
    res.status(200).json({
    message: "Logout endpoint reached",
    description: "This endpoint will log out the current user"
});
});