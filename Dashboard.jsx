import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/SideBar";
import { apiRequest } from "../utils/api";

function Dashboard({ user, logout }) {

    const navigate = useNavigate();
    const [notes, setNotes] = useState([]);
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

    return (

        <div className="dashboard-layout">

            <Sidebar
                activePage="dashboard"
                setActivePage={(page) => navigate(`/${page}`)}
                user={user}
                logout={logout}
            />

            <main className="dashboard-main">

                {/* HEADER */}

                <header className="page-header">

                    <div>
                        <p className="eyebrow">YOUR STUDY SPACE</p>
                        <h1>HOME</h1>
                        <p>Welcome back, {user?.name}!</p>
                    </div>

                </header>

                {/* BANNER */}

                <div className="dashboard-banner">

                    <div>
                        <h2>Keep Learning, Keep Growing!</h2>

                        <p>
                            Your knowledge becomes more valuable
                            when you organize and share it.
                        </p>
                    </div>

                    <span>📚</span>

                </div>

                {/* STATISTICS */}

                <div className="stats-grid">

                    <div className="stat-card">
                        <span>📝</span>

                        <div>
                            <h3>{notes.length}</h3>
                            <p>My Reviewers</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <span>👥</span>

                        <div>
                            <h3>
                                {notes.filter(note =>
                                    Boolean(note.is_public)
                                ).length}
                            </h3>

                            <p>Shared Reviewers</p>
                        </div>
                    </div>

                </div>

                {/* CREATE OPTIONS */}

                <section className="create-options">

                    <div className="section-heading">
                        <div>
                            <h2>Create Study Materials</h2>
                        </div>
                    </div>

                </section>

                {message && (
                    <p className="form-message">{message}</p>
                )}

            </main>
        </div>
    );
}

export default Dashboard;