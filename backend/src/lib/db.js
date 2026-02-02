import mongoose from  "mongoose"
import {ENV} from "./env.js"

export const connectDB = async () => {

    try{
        
        if (!MONGODB_URL) throw new Error("Mongo_URL is not set");

        const connect = await mongoose.connect(ENV.MONGODB_URL)
        console.log("MONGODB CONNECTED:", connect.connection.host)  
    
    } catch (error) {
        console.error("error connection to mongodb ", error)
        process.exit(1); // 1 fail, 0 sucess
    }
}