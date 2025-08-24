import express  from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import postRoutes from "./routes/post.routes.js";
import userRoutes from "./routes/user.routes.js";
import path from "path";  // <-- add this
import { fileURLToPath } from "url"; // <-- add this

dotenv.config();

const app = express();

// resolve __dirname since you're using ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ serve uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(cors());
app.use(express.json());
app.use(postRoutes);
app.use(userRoutes);
app.use(express.static("uploads"));


const start = async () => {
    const connectDB = await mongoose.connect("mongodb+srv://hs2287675:dabbu004@cluster0.hbyglrb.mongodb.net/")
    app.listen(9090,() => {
        console.log("Server is running on port 9090");
    });
       
    

}
start();