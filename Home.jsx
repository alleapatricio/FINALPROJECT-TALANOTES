import React from "react";
import { Link } from "react-router-dom";

function Home() {

    return (
        <div className="home-page">

            <nav className="home-navbar">
                <h2 className="home-logo">🦋TalaNotes </h2>

                <div className="home-nav-links">
                    <Link to="/login">Login</Link>
                    <Link to="/register" className="nav-register"> Get Started </Link>
                </div>

            </nav>

            <section className="hero-section">

                <div className="hero-text">
                    <span className="hero-label"> YOUR DIGITAL STUDY COMPANION </span>

                    <h1>
                        Your Notes, Your Knowledge, Your Success.
                    </h1>

                    <p>
                       <i>Welcome to TalaNotes! Create, organize,
                        upload, and share your study materials
                        with fellow students.</i>
                    </p>

                    <div className="hero-buttons">
                        <Link to="/register" className="primary-btn"> Get Started </Link>
                        <Link to="/login" className="secondary-btn"> Login </Link>
                    </div>

                </div>

                <div className="hero-image">
                    <div className="hero-book">📚</div>
                </div>

            </section>
        </div>
    );
}

export default Home;