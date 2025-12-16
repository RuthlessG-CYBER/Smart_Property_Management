import mongoose from "mongoose"; 
import dotenv from "dotenv";
dotenv.config();   

export const connectDB = async() => {
    mongoose.connect(process.env.MONGODB_URL)
    .then(() => console.log("Database connected!"))
    .catch((err) => console.log(err));
}