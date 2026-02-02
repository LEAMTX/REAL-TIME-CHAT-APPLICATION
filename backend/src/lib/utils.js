import jwt from "jsonwebtoken";
//token created when the user is created, and the res contain the token , and is the back to the client thanks to the cookie with this token inside
import {ENV} from "./env.js";

export const generateToken = (userId, res) => {
const token = jwt.sign({userId},ENV.JWT_SECRET,
   { expiresIn: "7d"}
);
res.cookie("jwt", token, {
    maxAge: 7*24*60*60*1000 ,
//7 day convertion in MS
    httpOnly: true, //prevent from the XSS attacks cross site scripting
    sameSite: "strict", //csrf attacks
    secure: ENV.NODE_ENV === "development" ? false : true,
})
return token;
}

