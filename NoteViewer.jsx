import React from "react";
import { API_URL } from "../utils/api";

function NoteViewer({ note, onClose, showCloseButton = true }) {

    if (!note) return null;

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

                {note.image && (
                    <img
                        src={`${API_URL}/uploads/${encodeURIComponent(note.image)}`}
                        alt="Uploaded notes"
                        className="viewer-image"
                    />
                )}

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