require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

// Wait for schema setup and legacy data migration
const db = require("./config/database");

const app = express();
const allowedOrigins = [
    process.env.CLIENT_URL,
    "http://localhost:5174",
    "http://127.0.0.1:5174"
].filter(Boolean);

// Create uploads folder if missing
const uploadFolder = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

// Middleware
app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(uploadFolder));

const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/noteRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "TalaNotes Backend is running!"
    });
});

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        message: "API route not found."
    });
});

// Handle errors
app.use((error, req, res, next) => {
    console.error("Server error:", error);

    res.status(error.status || 500).json({
        message: error.message || "Internal server error."
    });
});

// Start server
const PORT = process.env.PORT || 5001;

db.ready.then(() => {
    app.listen(PORT, () => {
        console.log("TalaNotes Backend Started!");
        console.log(`Server: http://localhost:${PORT}`);
    });
}).catch((error) => {
    console.error("Backend startup failed:", error.message);
    process.exitCode = 1;
});