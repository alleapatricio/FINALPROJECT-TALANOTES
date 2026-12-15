import React, { useState } from "react";
import { apiRequest } from "../utils/api";

function UploadNotes({ onSuccess, onCancel }) {

    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [content, setContent] = useState("");
    const [image, setImage] = useState(null);
    const [isPublic, setIsPublic] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleUpload(event) {

        event.preventDefault();

        if (!image) {
            setMessage("Please select an image to upload.");
            return;
        }

        setLoading(true);
        setMessage("");

        try {

            const formData = new FormData();

            formData.append("title", title);
            formData.append("subject", subject);
            formData.append("content", content);
            formData.append("is_public", String(isPublic));
            formData.append("image", image);

            await apiRequest("/api/notes", {
                method: "POST",
                body: formData
            });

            setTitle("");
            setSubject("");
            setContent("");
            setImage(null);
            setIsPublic(false);

            event.target.reset();

            if (onSuccess) {
                onSuccess();
            }

        } catch (error) {

            setMessage(
                error.message || "Unable to upload notes."
            );

        } finally {

            setLoading(false);

        }
    }

    return (

        <div className="upload-container">

            <div className="upload-heading">
                <h2>📷 Upload Notes</h2>
                <p>
                    Upload photos of your notes and share them with others.
                </p>

            </div>

            <form onSubmit={handleUpload}>

                <label>Reviewer Title</label>
                <input
                    type="text"
                    placeholder="Enter reviewer title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <label>Subject</label>
                <input
                    type="text"
                    placeholder="Enter subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                />

                <label>Notes Description</label>
                <textarea
                    placeholder="Enter a description of your uploaded notes..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows="5"
                    required
                />

                <label>Choose Notes Image</label>
                <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                        setImage(e.target.files[0] || null)
                    }
                    required
                />

                {image && (

                    <p className="selected-file">
                        Selected file: {image.name}
                    </p>

                )}

                <label className="share-checkbox">

                    <input
                        type="checkbox"
                        checked={isPublic}
                        onChange={(e) => setIsPublic(e.target.checked)}
                    />
                    Share this reviewer with the community
                </label>

                <button
                    type="submit"
                    disabled={loading}
                    className="upload-button"
                >
                    {loading ? "Uploading..." : "Upload Notes"}
                </button>

                <button
                    type="button"
                    className="upload-button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>

                {message && (
                    <p className="form-message">{message}</p>
                )}

            </form>
        </div>
    );
}

export default UploadNotes;