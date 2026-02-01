import express from "express";
import { signup} from "../controller/auth.controller.js";

const router = express.Router();

router.post("/signup", signup ) ;
 

router.get("/login", (req, res) => { 
    res.send("Login endpoint");
    return res.status(200).json({
    message: "Login endpoint reached",
    description: "This endpoint will authenticate a user and return a token"
});
    
});

router.get("/logout", (req, res) => { 
    res.send("Logout endpoint");
    return res.status(200).json({
    message: "Logout endpoint reached",
    description: "This endpoint will log out the current user"
});

});
export default router;
