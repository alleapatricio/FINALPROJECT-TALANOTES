const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const User = require("../models/User");
const Note = require("../models/Note");

exports.register = async (req, res) => {

    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {

            return res.status(400).json({
                message: "Please complete all fields."
            });

        }

        if (password.length < 8) {

            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });

        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findByEmail(
            normalizedEmail
        );

        if (existingUser) {

            return res.status(409).json({
                message: "Email is already registered."
            });

        }

        const hashedPassword = await bcrypt.hash(
            password,
            10
        );

        const newUser = await User.create(
            name.trim(),
            normalizedEmail,
            hashedPassword
        );

        return res.status(201).json({
            message: "Account registered successfully!",
            user: newUser
        });

    } catch (error) {

        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Registration failed."
        });

    }

};


exports.login = async (req, res) => {

    try {
        const { email, password } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                message: "Email and password are required."
            });

        }

        const user = await User.findByEmail(
            email.trim().toLowerCase()
        );

        if (!user) {

            return res.status(401).json({
                message: "Invalid email or password."
            });

        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {

            return res.status(401).json({
                message: "Invalid email or password."
            });

        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({

            message: "Login successful!",

            token,

            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }

        });

    } catch (error) {

        console.error("Login error:", error);

        return res.status(500).json({
            message: "Login failed."
        });

    }

};

exports.getProfile = async (req, res) => {

    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                message: "Account not found."
            });
        }

        return res.status(200).json(user);

    } catch (error) {
        console.error("Profile error:", error);
        return res.status(500).json({
            message: "Unable to retrieve profile."
        });
    }

};

exports.updateProfilePhotos = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "Account not found." });
        }

        let oldPhotos = [];
        try {
            oldPhotos = JSON.parse(user.profile_photos || "[]");
        } catch {
            oldPhotos = [];
        }

        const photos = (req.files || []).map((file) => file.filename);
        await User.updateProfilePhotos(req.user.id, photos);

        const uploadFolder = path.join(__dirname, "../uploads");
        oldPhotos.forEach((filename) => {
            const imagePath = path.join(uploadFolder, path.basename(filename));
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        });

        return res.status(200).json({
            id: user.id,
            name: user.name,
            email: user.email,
            profile_photos: photos
        });
    } catch (error) {
        if (req.files) {
            req.files.forEach((file) => {
                if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            });
        }
        console.error("Profile photo update error:", error);
        return res.status(500).json({ message: "Unable to update profile photos." });
    }
};

exports.deleteAccount = async (req, res) => {
    try {
        const notes = await Note.findByUser(req.user.id);
        const result = await User.deleteById(req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Account not found."
            });
        }

        const uploadFolder = path.join(__dirname, "../uploads");
        const imagePaths = notes
            .flatMap((note) => note.images || (note.image ? [note.image] : []))
            .map((image) => path.join(uploadFolder, path.basename(image)));

        const cleanupResults = await Promise.all(imagePaths.map(async (imagePath) => {
            try {
                await fs.promises.unlink(imagePath);
                return null;
            } catch (error) {
                if (error.code === "ENOENT") {
                    return null;
                }

                console.error("Account image cleanup error:", error);
                return error;
            }
        }));

        const cleanupFailed = cleanupResults.some(Boolean);
        return res.status(200).json({
            message: cleanupFailed
                ? "Account deleted, but some uploaded files could not be removed."
                : "Account deleted successfully."
        });
    } catch (error) {
        console.error("Account deletion error:", error);
        return res.status(500).json({
            message: "Unable to delete account."
        });
    }
};