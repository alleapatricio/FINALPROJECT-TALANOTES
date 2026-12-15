import React from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/SideBar";
import UploadNotes from "../components/UploadNotes";

function UploadReviewerPage({ user, logout }) {
    const navigate = useNavigate();

    return (
        <div className="dashboard-layout">
            <Sidebar
                activePage="upload-reviewer"
                setActivePage={(page) => navigate(`/${page}`)}
                user={user}
                logout={logout}
            />

            <main className="dashboard-main">
                <header className="page-header">
                    <div>
                        <p className="eyebrow">ADD TO YOUR STUDY LIBRARY</p>
                        <h1>Upload Reviewer</h1>
                        <p>Upload 1-5 photos of your notes to create a reviewer.</p>
                    </div>
                </header>

                <UploadNotes
                    onSuccess={() => navigate("/my-reviewers")}
                    onCancel={() => navigate("/dashboard")}
                />
            </main>
        </div>
    );
}

export default UploadReviewerPage;