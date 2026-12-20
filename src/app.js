import express from "express"
import path from "node:path"
import { fileURLToPath } from "node:url"
import studentRoutes from "./routes/studentRoutes.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app=express()

app.use(express.json())
app.use(express.static(path.join(__dirname, "..", "public")))
app.use("/api/students",studentRoutes)
app.use("/api", (req,res)=>{
    res.status(404).json({
        message:"Route not found"
    })
})

export default app;
