import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { router } from "./routes/userRoutes.js";
import { startAutoCancelScheduler } from "./controllers/bookingController.js";

dotenv.config();


const app = express();


app.use(cors(
    {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"]
    }
));
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({ message: "Welcome to Panda's API!" });
});

const port = process.env.PORT || 5050;

app.use("/api/v1", router)
startAutoCancelScheduler();

app.listen(port,"0.0.0.0", () => {
    try {
        connectDB();
        console.log(`Server is running on http://localhost:${port}`);
    } catch (error) {
        console.log(`Something went wrong from server ${error}`)
    }
});