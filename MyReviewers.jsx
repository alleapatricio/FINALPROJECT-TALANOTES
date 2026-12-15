import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/SideBar";
import SearchBar from "../components/SearchBar";
import NoteCard from "../components/NoteCard";
import NoteViewer from "../components/NoteViewer";
import EditReviewer from "../components/EditReviewer";
import { apiRequest } from "../utils/api";

function MyReviewers({ user, logout }) {
    const navigate = useNavigate();
    const [notes, setNotes] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedNote, setSelectedNote] = useState(null);
    const [editingNote, setEditingNote] = useState(null);
    const [message, setMessage] = useState("");

    async function loadNotes() {
        try {
            const data = await apiRequest("/api/notes/mine");
            setNotes(Array.isArray(data) ? data : data.notes || []);
        } catch (error) {
            setMessage(error.message);
        }
    }

    useEffect(() => {
        loadNotes();
    }, []);

    async function handleEditSaved() {
        setEditingNote(null);
        setMessage("Reviewer updated successfully!");
        await loadNotes();
    }

    async function deleteNote(id) {
        if (!window.confirm("Delete this reviewer?")) {
            return;
        }

        try {
            await apiRequest(`/api/notes/${id}`, {
                method: "DELETE"
            });
            setMessage("Reviewer deleted successfully!");
            await loadNotes();
        } catch (error) {
            setMessage(error.message);
        }
    }

    const keyword = search.toLowerCase();
    const filteredNotes = notes.filter((note) =>
        (note.title || "").toLowerCase().includes(keyword) ||
        (note.subject || "").toLowerCase().includes(keyword) ||
        (note.author || "").toLowerCase().includes(keyword)
    );

    return (
        <div className="dashboard-layout">
            <Sidebar
                activePage="my-reviewers"
                setActivePage={(page) => navigate(`/${page}`)}
                user={user}
                logout={logout}
            />

            <main className="dashboard-main">
                <header className="page-header">
                    <div>
                        <p className="eyebrow">YOUR STUDY SPACE</p>
                        <h1>My Reviewers</h1>
                        <p>Manage your created and uploaded reviewers.</p>
                    </div>
                    <button className="upload-top-btn" onClick={() => navigate("/create-reviewer")}>
                        + Create Reviewer
                    </button>
                </header>

                <SearchBar search={search} setSearch={setSearch} />

                {message && <p className="form-message">{message}</p>}

                <section className="dashboard-notes">
                    <div className="notes-grid">
                        {filteredNotes.length === 0 ? (
                            <div className="empty-state">
                                <span>🛑</span>
                                <h3>{search ? "No reviewers found" : "No reviewers yet"}</h3>
                                <p>Create or upload a reviewer to get started.</p>
                            </div>
                        ) : (
                            filteredNotes.map((note) => (
                                <NoteCard
                                    key={note.id}
                                    note={note}
                                    onView={setSelectedNote}
                                    onEdit={setEditingNote}
                                    onDelete={deleteNote}
                                    showEdit={true}
                                    showDelete={true}
                                />
                            ))
                        )}
                    </div>
                </section>

                <NoteViewer
                    note={selectedNote}
                    onClose={() => setSelectedNote(null)}
                    showCloseButton={false}
                />

                {editingNote && (
                    <EditReviewer
                        key={editingNote.id}
                        note={editingNote}
                        onSave={handleEditSaved}
                        onCancel={() => setEditingNote(null)}
                    />
                )}
            </main>
        </div>
    );
}

export default MyReviewers;