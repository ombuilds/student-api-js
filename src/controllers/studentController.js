import Student from "../models/studentModel.js";

export const createStudent=async(req,res)=>{
    try {
        const {name,email,age,course}=req.body;
        const newUser= await Student.create({
            name,
            email,
            age,
            course
        })

        res.status(201).json({
            message:"User created successfully..",
            student:newUser
        })
    } catch (error) {
        const isValidationError = error.name === "ValidationError";
        res.status(isValidationError ? 400 : 500).json({
            message: isValidationError ? error.message : "Internal server error",
            error:error.message
        })
    }

}

export const getStudents=async(req,res)=>{
    try {
        const allUsers=await Student.find()
        res.status(200).json({
            message:"all students fetched sucessfully",
            student:allUsers

        })
    } catch (error) {
        res.status(500).json({
            message:"Internal error occured",
            error:error.message
        })
    }
}

export const getStudentById=async(req,res)=>{
    try {
        const id= req.params.id
        const studentWithId=await Student.findById(id)
        if(!studentWithId){
            return res.status(404).json({
                message:"Student not found"
            })
        }
        res.status(200).json({
            message:"Student found",
            details:studentWithId
        })
    } catch (error) {
        res.status(500).json({
            message:"Internal error occured",
            error:error.message
        })
    }
}

export const updateStudent=async(req,res)=>{
    try {
        const id= req.params.id
        const newData=req.body
        const newStudent=await Student.findByIdAndUpdate(id,newData,{
            new:true,
            runValidators:true

        })
        if(!newStudent){
            return res.status(404).json({
                message:"Student not found"
            })
        }
        res.status(200).json({
            message:"Student Updated succesfully",
            details:newStudent
        })
    } catch (error) {
        res.status(500).json({
            message:"Internal error occured",
            error:error.message
        })
    }
}

export const deleteStudent=async(req,res)=>{
    try {
        const id= req.params.id
        const delStudent=await Student.findByIdAndDelete(id)
        
        if(!delStudent){
            return res.status(404).json({
                message:"Student not found"
            })
        }
        res.status(200).json({
            message:"Student Deleted succesfully",
            details:delStudent
        })
    } catch (error) {
        res.status(500).json({
            message:"Internal error occured",
            error:error.message
        })
    }
}