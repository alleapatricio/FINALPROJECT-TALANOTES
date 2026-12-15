const fs = require("fs");
const path = require("path");
const Note = require("../models/Note");

function removeReviewerImage(filename) {
    if (!filename) {
        return;
    }

    const imagePath = path.join(__dirname, "../uploads", filename);
    if (fs.existsSync(imagePath)) {
        try {
            fs.unlinkSync(imagePath);
        } catch (error) {
            console.error("Reviewer image cleanup error:", error);
        }
    }
}

exports.createNote = async (req, res) => {

    try {
        const { title, subject, content, is_public } = req.body;

        if (!title || !subject || !content) {

            return res.status(400).json({
                message: "Title, subject, and content are required."
            });

        }
        const publicValue = is_public === "true" ? 1 : 0;

        const images = (req.files || []).map((file) => file.filename);

        if (req.body.upload_type === "photos" && images.length < 1) {
            return res.status(400).json({
                message: "Please upload between 1 and 5 photos."
            });
        }

        const note = await Note.create({

            title: title.trim(),
            subject: subject.trim(),
            content: content.trim(),

            images,

            is_public: publicValue,

            user_id: req.user.id

        });

        return res.status(201).json({

            message: "Reviewer uploaded successfully!",
            note

        });

    } catch (error) {

        console.error("Create note error:", error);

        (req.files || []).forEach((file) => removeReviewerImage(file.filename));

        return res.status(500).json({
            message: "Unable to upload reviewer."
        });

    }

};

exports.updateNote = async (req, res) => {
    try {
        const { title, subject, content, is_public } = req.body;

        if (
            typeof title !== "string" || !title.trim() ||
            typeof subject !== "string" || !subject.trim() ||
            typeof content !== "string" || !content.trim()
        ) {
            (req.files || []).forEach((file) => removeReviewerImage(file.filename));
            return res.status(400).json({
                message: "Title, subject, and content are required."
            });
        }

        const noteId = req.params.id;
        const existingNote = await Note.findById(noteId);

        if (!existingNote) {
            (req.files || []).forEach((file) => removeReviewerImage(file.filename));
            return res.status(404).json({
                message: "Reviewer not found."
            });
        }

        if (existingNote.user_id !== req.user.id) {
            (req.files || []).forEach((file) => removeReviewerImage(file.filename));
            return res.status(403).json({
                message: "You cannot edit another student's reviewer."
            });
        }

        const uploadedImages = (req.files || []).map((file) => file.filename);
        const oldImages = existingNote.images || (existingNote.image ? [existingNote.image] : []);
        const result = await Note.update(noteId, req.user.id, {
            title: title.trim(),
            subject: subject.trim(),
            content: content.trim(),
            images: uploadedImages.length > 0 ? uploadedImages : oldImages,
            is_public: is_public === "true"
        });

        if (result.changes === 0) {
            (req.files || []).forEach((file) => removeReviewerImage(file.filename));
            return res.status(404).json({
                message: "Reviewer not found."
            });
        }

        if (uploadedImages.length > 0) {
            oldImages.forEach(removeReviewerImage);
        }

        return res.status(200).json({
            message: "Reviewer updated successfully."
        });
    } catch (error) {
        console.error("Update note error:", error);
        (req.files || []).forEach((file) => removeReviewerImage(file.filename));
        return res.status(500).json({
            message: "Unable to update reviewer."
        });
    }
};

exports.getPublicNotes = async (req, res) => {

    try {
        const notes = await Note.findAllPublic();
        return res.status(200).json(notes);
    } catch (error) {

        console.error("Public notes error:", error);
        return res.status(500).json({
            message: "Unable to retrieve community notes."
        });

    }

};

exports.getMyNotes = async (req, res) => {

    try {
        const notes = await Note.findByUser(req.user.id);
        return res.status(200).json(notes);
    } catch (error) {

        console.error("My notes error:", error);
        return res.status(500).json({
            message: "Unable to retrieve your notes."
        });

    }

};

exports.deleteNote = async (req, res) => {

    try {
        const noteId = req.params.id;
        const existingNote = await Note.findById(noteId);

        if (!existingNote) {
            return res.status(404).json({
                message: "Reviewer not found."
            });
        }

        if (existingNote.user_id !== req.user.id) {
            return res.status(403).json({
                message: "You cannot delete another student's reviewer."
            });
        }

        const result = await Note.delete(noteId, req.user.id);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Reviewer not found."
            });
        }

        (existingNote.images || (existingNote.image ? [existingNote.image] : []))
            .forEach(removeReviewerImage);

        return res.status(200).json({
            message: "Reviewer deleted successfully!"
        });

    } catch (error) {
        console.error("Delete note error:", error);

        return res.status(500).json({
            message: "Unable to delete reviewer."
        });

    }

};