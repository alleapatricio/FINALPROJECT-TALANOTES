import { useNavigate } from "react-router-dom";
import Sidebar from "../components/SideBar";
import CreateReviewer from "../components/CreateReviewer";

function CreateReviewerPage({ user, logout }) {
    const navigate = useNavigate();

    return (
        <div className="dashboard-layout">
            <Sidebar
                activePage="create-reviewer"
                setActivePage={(page) => navigate(`/${page}`)}
                user={user}
                logout={logout}
            />

            <main className="dashboard-main">
                <header className="page-header">
                    <div>
                        <p className="eyebrow">BUILD YOUR STUDY LIBRARY</p>
                        <h1>Create Reviewer</h1>
                        <p>Type and save a new reviewer for your study library.</p>
                    </div>
                </header>

                <CreateReviewer
                    onSuccess={() => navigate("/my-reviewers")}
                    onCancel={() => navigate("/dashboard")}
                />
            </main>
        </div>
    );
}

export default CreateReviewerPage;