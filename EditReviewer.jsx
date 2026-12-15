import React, { useState } from "react";
import { API_URL, apiRequest } from "../utils/api";

function EditReviewer({ note, onSave, onCancel }) {
    const [title, setTitle] = useState(note.title || "");
    const [subject, setSubject] = useState(note.subject || "");
    const [content, setContent] = useState(note.content || "");
    const [isPublic, setIsPublic] = useState(note.is_public === true || note.is_public === 1);
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const existingImages = Array.isArray(note.images) ? note.images : note.image ? [note.image]: [];

    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("subject", subject);
            formData.append("content", content);
            formData.append("is_public", String(isPublic));

            images.forEach((image) => formData.append("images", image));

            await apiRequest(`/api/notes/${note.id}`, {
                method: "PUT",
                body: formData
            });

            await onSave();
        } catch (error) {
            setMessage(error.message || "Unable to update reviewer.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay">
            <div className="edit-reviewer-modal" role="dialog" aria-modal="true" aria-labelledby="edit-reviewer-title">
                <h2 id="edit-reviewer-title">Edit Reviewer</h2>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="edit-reviewer-title-input">Reviewer Title</label>
                    <input
                        id="edit-reviewer-title-input"
                        type="text"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        required
                    />

                    <label htmlFor="edit-reviewer-subject">Subject</label>
                    <input
                        id="edit-reviewer-subject"
                        type="text"
                        value={subject}
                        onChange={(event) => setSubject(event.target.value)}
                        required
                    />

                    <label htmlFor="edit-reviewer-content">Reviewer Content</label>
                    <textarea
                        id="edit-reviewer-content"
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        rows="12"
                        required
                    />

                    {existingImages.map((image, index) => (
                        <img
                            key={image}
                            src={`${API_URL}/uploads/${encodeURIComponent(image)}`}
                            alt={`Current reviewer photo ${index + 1}`}
                            className="edit-reviewer-image"
                        />
                    ))}
                    <label htmlFor="edit-reviewer-images">
                        {existingImages.length ? "Edit Photos (optional)" : "Add Reviewer Photos (optional)"}
                    </label>
                    <input
                        id="edit-reviewer-images"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        multiple
                        onChange={(event) => {
                            const selectedImages = Array.from(event.target.files || []);
                            setMessage("");

                            if (selectedImages.length > 5) {
                                setImages([]);
                                event.target.value = "";
                                setMessage("You can upload a maximum of 5 photos.");
                                return;
                            }

                            setImages(selectedImages);
                        }}
                    />
                    {images.length > 0 && (
                        <p className="selected-file">
                            {images.length} replacement photo{images.length === 1 ? "" : "s"} selected
                        </p>
                    )}

                    <label className="share-checkbox">
                        <input
                            type="checkbox"
                            checked={isPublic}
                            onChange={(event) => setIsPublic(event.target.checked)}
                        />
                        Share this reviewer with the community
                    </label>

                    <button type="submit" className="upload-button" disabled={loading}>
                        {loading ? "Saving..." : "Save Changes"}
                    </button>
                    <button type="button" className="upload-button" onClick={onCancel} disabled={loading}>
                        Cancel
                    </button>

                    {message && <p className="form-message">{message}</p>}
                </form>
                
            </div>

        </div>
    );
}

export default EditReviewer;