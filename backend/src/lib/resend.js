import {Resend} from 'resend';
// import dotenv from 'dotenv';

import {ENV} from "./env.js"; //import this object env from env.js file 
// dotenv.config();
export const resendClient = new Resend(ENV.RESEND_API_KEY);
 
// sender informations 
export const sender = {
 email:ENV.EMAIL_FROM,
 name: ENV.EMAIL_FROM_NAME,   
};

