import React from "react";
import {API_URL} from "../utils/api";

function NoteCard({ note, onView, onEdit, onDelete, showEdit = false, showDelete = false }) {

    return (
        <div className="note-card">

            {note.image && (
                <img src={`${API_URL}/uploads/${encodeURIComponent(note.image)}`} alt="Study material" className="note-image"/>
            )}

            <div className="note-card-content">
                <span className="subject-tag">
                    {note.subject}
                </span>

                <h3>{note.title}</h3>

                <p className="note-preview">
                    {note.content}
                </p>

                <p className="note-author">
                    Uploaded by: {note.author || "You"}
                </p>

                <div className="note-card-actions">
                    <button
                        className="view-btn"
                        onClick={() => onView(note)}>
                        View Notes
                    </button>

                    {showEdit && (
                        <button
                            className="edit-btn"
                            onClick={() => onEdit(note)}>
                            Edit
                        </button>
                    )}

                    {showDelete && (
                        <button
                            className="delete-btn"
                            onClick={() => onDelete(note.id)}>
                            Delete
                        </button>
                    )}
                </div>

            </div>
            
        </div>
    );
}

export default NoteCard;