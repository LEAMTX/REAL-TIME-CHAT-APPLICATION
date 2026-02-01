import mongoose from  "mongoose"

export const connectDB = async () => {
    try{
       const connect = await mongoose.connect(process.env.MONGODB_URL)
        console.log("MONGODB CONNECTED:", connect.connection.host)  
    
    } catch (error) {
console.error("error connection to mongodb ", error)
process.exit(1); // 1 fail, 0 sucess
    }
}