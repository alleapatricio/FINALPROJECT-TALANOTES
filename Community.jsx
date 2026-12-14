import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/SideBar";
import SearchBar from "../components/SearchBar";
import NoteCard from "../components/NoteCard";
import NoteViewer from "../components/NoteViewer";
import { apiRequest } from "../utils/api";

function Community({ user, logout }) {

    const navigate = useNavigate();
    const [notes, setNotes] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedNote, setSelectedNote] = useState(null);
    const [message, setMessage] = useState("");

    async function loadCommunityNotes() {
        try {
            const data = await apiRequest("/api/notes");
            setNotes(data);

        } catch (error) {
            setMessage(error.message);
        }
    }

    useEffect(() => {
        loadCommunityNotes();
    }, []);

    const filteredNotes = notes.filter((note) => {
        const keyword = search.toLowerCase();

        return (
            note.title.toLowerCase().includes(keyword) ||
            note.subject.toLowerCase().includes(keyword) ||
            (note.author || "").toLowerCase().includes(keyword)
        );

    });

    return (
        <div className="dashboard-layout">

            <Sidebar
                activePage="shared-reviewers"
                setActivePage={(page) => navigate(`/${page}`)}
                user={user}
                logout={logout}
            />

            <main className="dashboard-main">
                <header className="page-header">

                    <div>
                        <p className="eyebrow">LEARN TOGETHER</p>
                        <h1>Shared Reviewers</h1>
                        <p>Discover reviewers shared by other students.</p>
                    </div>

                </header>

                <SearchBar
                    search={search}
                    setSearch={setSearch}
                />

                {message && (
                    <p className="form-message">{message}</p>
                )}

                <section className="dashboard-notes">

                    <div className="notes-grid">
                        {filteredNotes.length === 0 ? (

                            <div className="empty-state">
                                <span> 🛑 </span>
                                <h3>No shared reviewers yet</h3>
                                <p>
                                    Be the first student to share
                                    a useful reviewer!
                                </p>
                            </div>

                        ) : (

                            filteredNotes.map((note) => (

                                <NoteCard
                                    key={note.id}
                                    note={note}
                                    onView={setSelectedNote}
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

            </main>
        </div>
    );
}

export default Community;