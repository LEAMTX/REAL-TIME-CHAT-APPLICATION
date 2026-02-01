import mongoose from "mongoose";

const userShema = new mongoose.Schema ({
    email:{
        type: String,
        required:true,
        unique:true
    },
    fullName: {
        type: String,
        required: true,
    },
     password: {
        type: String,
        required: true,
        minlength:6
    },
     profilePic: {
        type: String,
        default: "",
    }, 
}, { timestamps:true}); // created at and updated at //lastlogin

const User = mongoose.model("User", userShema)
export default User; //auth controler use userobject