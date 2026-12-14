import React from "react";

function Sidebar({ activePage, setActivePage, user, logout }) {

    const menuItems = [
        { id: "dashboard", icon: "⌂", label: "HOME" },
        { id: "my-reviewers", icon: "📝", label: "My Reviewers" },
        { id: "shared-reviewers", icon: "👥", label: "Shared Reviewers" },
        { id: "create-reviewer", icon: "✍️", label: "Create Reviewer" },
        { id: "upload-reviewer", icon: "📷", label: "Upload Reviewer" },
        { id: "profile", icon: "◉", label: "My Profile" }
    ];

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <span> 🦋 </span> TalaNotes
            </div>

            <p className="sidebar-label">MENU</p>

            <nav>
                {menuItems.map((item) => (

                    <button key={item.id} className={activePage === item.id ? "sidebar-link active" : "sidebar-link"}
                        onClick={() => setActivePage(item.id)}>
                        <span>{item.icon}</span>
                        {item.label}
                    </button>

                ))}
            </nav>

            <div className="sidebar-bottom">

                <div className="sidebar-user">
                    <div className="user-avatar">
                        {user?.name?.charAt(0).toUpperCase() || "S"}
                    </div>

                    <div>
                        <strong>{user?.name || "Student"}</strong>
                        <p>Student Account</p>
                    </div>
                </div>

                <button className="sidebar-logout" onClick={logout}>
                    Logout
                </button>

            </div>
        </aside>
    );
}

export default Sidebar;