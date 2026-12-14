import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/SideBar";
import { apiRequest } from "../utils/api";

function Profile({ user, logout }) {

    const navigate = useNavigate();
    const [profile, setProfile] = useState(user);
    const [message, setMessage] = useState("");
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {

        async function loadProfile() {

            try {

                const data = await apiRequest("/api/auth/me");

                setProfile(data);

            } catch (error) {

                setMessage(error.message);

            }

        }

        loadProfile();

    }, []);

    async function deleteAccount() {
        const confirmed = window.confirm(
            "Permanently delete your TalaNotes account and all your reviewers? This cannot be undone."
        );

        if (!confirmed) {
            return;
        }

        setDeleting(true);
        setMessage("");

        try {
            await apiRequest("/api/auth/me", {
                method: "DELETE"
            });
            logout();
        } catch (error) {
            setMessage(error.message);
            setDeleting(false);
        }
    }

    return (
        <div className="dashboard-layout">

            <Sidebar
                activePage="profile"
                setActivePage={(page) => navigate(`/${page}`)}
                user={user}
                logout={logout}
            />

            <main className="dashboard-main">

                <header className="page-header">
                    <div>
                        <p className="eyebrow">YOUR ACCOUNT</p>
                        <h1>My Profile</h1>
                        <p>View your TalaNotes account information.</p>
                    </div>
                </header>

                <section className="profile-card">

                    <div className="profile-avatar">
                        {profile?.name?.charAt(0).toUpperCase() || "S"}
                    </div>

                    <h2>{profile?.name}</h2>

                    <p className="profile-role">TalaNotes Student</p>

                    <div className="profile-information">

                        <div>
                            <span>Full Name</span>
                            <strong>{profile?.name}</strong>
                        </div>

                        <div>
                            <span>Email Address</span>
                            <strong>{profile?.email}</strong>
                        </div>

                        <div>
                            <span>Account Type</span>
                            <strong>Student</strong>
                        </div>

                    </div>

                    {message && (
                        <p className="form-message">{message}</p>
                    )}

                    <button
                        className="profile-logout"
                        onClick={logout}>
                        Logout
                    </button>

                    <div className="account-danger-zone">
                        <button
                            className="delete-account-btn"
                            type="button"
                            onClick={deleteAccount}
                            disabled={deleting}
                        >
                            {deleting ? "Deleting account..." : "Delete My Account"}
                        </button>
                    </div>

                </section>
            </main>
        </div>
    );
}

export default Profile;