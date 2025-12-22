import dotenv from "dotenv";
dotenv.config(); // MUST be first

import mongoose from "mongoose";
import app from "./app.js";
import "./config/redis.js";
import "./utils/mailer.js";

const PORT = process.env.PORT || 4000;

console.log("ENV CHECK:", {
  MONGO_URI: process.env.MONGO_URI,
  EMAIL_HOST: process.env.EMAIL_HOST,
  REDIS_HOST: process.env.REDIS_HOST,
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed", err);
    process.exit(1);
  });
