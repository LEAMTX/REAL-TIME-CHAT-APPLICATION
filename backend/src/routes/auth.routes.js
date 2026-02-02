import express from "express";
import { signup, login, logout} from "../controller/auth.controller.js";

const router = express.Router();

router.post("/signup", signup ) ;
 
router.post("/login", login); //cookies
    
router.post("/logout", logout); //post method for logout is the best pratice


export default router;
