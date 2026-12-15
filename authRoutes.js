const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

const uploadFolder = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, callback) => callback(null, uploadFolder),
    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        callback(null, `profile-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
    }
});

const profileUpload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024, files: 5 },
    fileFilter: (req, file, callback) => {
        if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(new Error("Only JPG, PNG, and WEBP photos are allowed."));
        }
    }
});

//register
router.post("/register", authController.register);

//sa login
router.post("/login", authController.login);

// get loggen in student
router.get("/me", authMiddleware, authController.getProfile);
router.put("/me/photos", authMiddleware, profileUpload.array("photos", 5), authController.updateProfilePhotos);
router.delete("/me", authMiddleware, authController.deleteAccount);

module.exports = router;