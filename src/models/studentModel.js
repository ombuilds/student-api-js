import mongoose, { mongo } from "mongoose";

const studentSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    age:{
        type:Number,
        required:true
    },
    course:{
        type:String,
        required:true
    }
});

const Student=new mongoose.model("Student",studentSchema);

export default Student