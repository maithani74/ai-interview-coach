// server.js
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import authRoutes from "./routes/User.js";
import videoRoutes from './routes/Video.js';
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/video', videoRoutes);

mongoose
  .connect("mongodb+srv://rahul:maithani@cluster0.nf2i66t.mongodb.net/")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

app.use("/api/auth", authRoutes);

app.listen(5000, () => console.log("Server running on port 5000"));