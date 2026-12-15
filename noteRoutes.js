const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const noteController = require("../controllers/noteController");
const authMiddleware = require("../middleware/authMiddleware");

// create uploads folder if missing
const uploadFolder = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

// multer storage 
const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, uploadFolder);
    },

    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueName =
            Date.now() + "-" +
            Math.round(Math.random() * 1E9) +
            extension;
        callback(null, uniqueName);
    }
});

// allowed image types
const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const upload = multer({storage, limits: { fileSize: 50 * 1024 * 1024
    },

    fileFilter: (req, file, callback) => {
        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(
                new Error("Only JPG, PNG, and WEBP images are allowed.")
            );
        }
    }
});

function uploadNoteImages(req, res, next) {
    upload.array("images", 5)(req, res, (error) => {
        if (!error) {
            return next();
        }

        const message = error instanceof multer.MulterError &&
            error.code === "LIMIT_UNEXPECTED_FILE"
            ? "You can upload a maximum of 5 photos."
            : error.message;

        return res.status(400).json({ message });
    });
}

// get all public reviewers
router.get("/", authMiddleware, noteController.getPublicNotes);

// get your personal reviewers
router.get("/mine", authMiddleware, noteController.getMyNotes);

// create new note
router.post(
    "/",
    authMiddleware,
    uploadNoteImages,
    noteController.createNote
);

router.put(
    "/:id",
    authMiddleware,
    uploadNoteImages,
    noteController.updateNote
);

router.delete(
    "/:id",
    authMiddleware,
    noteController.deleteNote
);

module.exports = router;