
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const jobRoutes = require("./routes/jobRoutes");

const app = express();

console.log("MY UPDATED SERVER CODE IS RUNNING");

// Middleware
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log("INCOMING REQUEST:", req.method, req.url);
  next();
});

// API Routes
app.use("/api/profile", profileRoutes);
app.use("/api/jobs", jobRoutes);

app.use("/api/auth", (req, res, next) => {
  console.log("AUTH REQUEST RECEIVED:", req.method, req.url);
  next();
}, authRoutes);

// Test Route
app.get("/check", (req, res) => {
  res.send("NEW SERVER IS WORKING");
});

// Home Route
app.get("/", (req, res) => {
  console.log("HOME ROUTE HIT!");
  res.send("Upwork Agent API is running!");
});

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
  try {
    console.log("Starting MongoDB connection...");

    await connectDB();

    console.log("MongoDB connection step completed.");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("START SERVER ERROR:", error.message);
  }
};

startServer();
module.exports = app;
