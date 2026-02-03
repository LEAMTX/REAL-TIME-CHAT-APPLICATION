import express from "express";
import { signup, login, logout, updateProfile} from "../controller/auth.controller.js";
import { protectRoute } from "../../middlewear/auth.middleware.js";

const router = express.Router();

router.post("/signup", signup ) ;
 
router.post("/login", login); //cookies
    
router.post("/logout", logout); //post method for logout is the best practice

router.put("/update-profile", protectRoute, updateProfile); //they have to be authentificated before the update 
//protectroute verify if the user is authentificated before update his profile
//verify the token in the cookie, the token is valid? --> authentificated ( verify with protectedroute middlewear )--> update profile, if is not --> error
router.get("/check", protectRoute, (req,res) => res.status(200).json(req.user))
export default router;
