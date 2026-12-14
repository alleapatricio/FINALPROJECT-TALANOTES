const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

//register
router.post("/register", authController.register);

//sa login
router.post("/login", authController.login);

// get loggen in student
router.get("/me", authMiddleware, authController.getProfile);
router.delete("/me", authMiddleware, authController.deleteAccount);

module.exports = router;