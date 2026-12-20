import app from "./src/app.js"
import dotenv from "dotenv"
import connectDB from "./src/config/db.js"

dotenv.config()

const PORT=process.env.PORT || 5000

const startServer=async()=>{
    try {
        await connectDB();
        app.listen(PORT,()=>{
            console.log("Server started at port",PORT);
            
        })
    } catch (error) {
        console.log("server failed !!!!");
        process.exit(1);
        
    }
}

startServer();
