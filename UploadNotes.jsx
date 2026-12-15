import React, { useState } from "react";
import { apiRequest } from "../utils/api";

function UploadNotes({ onSuccess, onCancel }) {

    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [content, setContent] = useState("");
    const [images, setImages] = useState([]);
    const [isPublic, setIsPublic] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleUpload(event) {

        event.preventDefault();

        if (images.length < 1 || images.length > 5) {
            setMessage("Please select between 1 and 5 photos.");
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
            formData.append("upload_type", "photos");
            images.forEach((image) => formData.append("images", image));

            await apiRequest("/api/notes", {
                method: "POST",
                body: formData
            });

            setTitle("");
            setSubject("");
            setContent("");
            setImages([]);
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

                <label>Select a Photo (1-5)</label>
                <input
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
                    required
                />

                {images.length > 0 && (
                    <p className="selected-file">
                        {images.length} photo{images.length === 1 ? "" : "s"} selected:{" "}
                        {images.map((image) => image.name).join(", ")}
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