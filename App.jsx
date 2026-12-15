import React, { useEffect, useState } from "react";
import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Community from "./pages/Community";
import MyReviewers from "./pages/MyReviewers";
import CreateReviewerPage from "./pages/CreateReviewerPage";
import UploadReviewerPage from "./pages/UploadReviewerPage";
import Profile from "./pages/Profile";
import { apiRequest } from "./utils/api";

function AppContent() {

    const [user, setUser] = useState(null);
    const [checkingAuth, setCheckingAuth] = useState(true);

    useEffect(() => {

        async function checkLogin() {

            const token = localStorage.getItem("talanotes_token");

            if (!token) {
                setCheckingAuth(false);
                return;
            }

            try {

                const data = await apiRequest("/api/auth/me");

                setUser(data);

            } catch (error) {

                localStorage.removeItem("talanotes_token");
                setUser(null);

            } finally {

                setCheckingAuth(false);

            }

        }

        checkLogin();

    }, []);

    function logout() {

        localStorage.removeItem("talanotes_token");
        setUser(null);

        window.location.href = "/login";

    }

    if (checkingAuth) {

        return (
            <div className="loading-screen">
                <h2> 🦋 TalaNotes</h2>
                <p>Loading your study space...</p>
            </div>
        );

    }

    return (

        <Routes>

            <Route path="/" element={<Home />}/>
            <Route path="/login" element={ user ? <Navigate to="/dashboard" replace /> : <Login onLogin={setUser} />} />
            <Route path="/register" element={ user ? <Navigate to="/dashboard" replace /> : <Register />} />
            <Route path="/dashboard" element={ user ? <Dashboard user={user} logout={logout} />: <Navigate to="/login" replace />}/>
            <Route path="/my-reviewers" element={ user ? <MyReviewers user={user} logout={logout} /> : <Navigate to="/login" replace />} />
            <Route path="/shared-reviewers" element={ user ? <Community user={user} logout={logout} /> : <Navigate to="/login" replace />} />
            <Route path="/create-reviewer" element={ user ? <CreateReviewerPage user={user} logout={logout} /> : <Navigate to="/login" replace />} />
            <Route path="/upload-reviewer" element={ user ? <UploadReviewerPage user={user} logout={logout} /> : <Navigate to="/login" replace />} />
            <Route path="/community" element={<Navigate to="/shared-reviewers" replace />} />
            <Route path="/profile" element={ user ? <Profile user={user} logout={logout} />: <Navigate to="/login" replace /> }/>
            <Route path="*" element={<Navigate to="/" replace />}/>

        </Routes>

    );

}

function App() {

    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );

}

export default App;