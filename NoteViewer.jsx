import React from "react";
import { API_URL } from "../utils/api";

function NoteViewer({ note, onClose, showCloseButton = true }) {

    if (!note) return null;
    const images = Array.isArray(note.images)
        ? note.images
        : note.image
            ? [note.image]
            : [];

    return (
        <div className="modal-overlay">

            <div className="note-viewer">
                <button
                    className="close-btn"
                    onClick={onClose}>
                    ✕
                </button>

                <span className="subject-tag">
                    {note.subject}
                </span>

                <h2>{note.title}</h2>

                <p className="note-author">
                    Uploaded by: {note.author || "Student"}
                </p>

                {images.map((image, index) => (
                    <img
                        key={image}
                        src={`${API_URL}/uploads/${encodeURIComponent(image)}`}
                        alt={`Uploaded notes photo ${index + 1}`}
                        className="viewer-image"
                    />
                ))}

                <div className="full-note-content">
                    {note.content}
                </div>

                {showCloseButton && (
                    <button
                        className="close-viewer-btn"
                        onClick={onClose}>
                        Close
                    </button>
                )}
            </div>
            
        </div>
    );
}

export default NoteViewer;