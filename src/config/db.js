import mongoose from "mongoose";

const connectDB = async () => {
    // Your code here
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected successfully.....");
        
    } catch (error) {
        console.log("error occured", error.message);
        process.exit(1);
        
    }
};

export default connectDB;