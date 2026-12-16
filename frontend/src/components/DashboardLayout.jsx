import { NavLink, Outlet } from "react-router-dom";
import {
    Webhook,
    LayoutDashboard,
    LogOut,
    CircleUserRound
} from "lucide-react";

import useAuthStore from "../store/authStore";
import ThemeToggle from "./ThemeToggle";
import "../styles/layout.css";

function DashboardLayout() {
    const { user, logout } = useAuthStore();

    return (
        <div className="dashboard-layout">

            <aside className="sidebar">

                <div className="sidebar-brand">
                    <Webhook size={25} />
                    <span>HookWatch</span>
                </div>

                <div className="sidebar-label">
                    WORKSPACE
                </div>

                <nav className="sidebar-nav">

                    <NavLink to="/dashboard" className="sidebar-link">
                        <LayoutDashboard size={19} />
                        <span>Dashboard</span>
                    </NavLink>

                    <NavLink to="/endpoints" className="sidebar-link">
                        <Webhook size={19} />
                        <span>Endpoints</span>
                    </NavLink>

                </nav>

                <div className="sidebar-bottom">

                    <div className="sidebar-user">
                        <CircleUserRound size={30} />

                        <div className="user-info">
                            <strong>{user?.name}</strong>
                            <small>{user?.email}</small>
                        </div>
                    </div>

                    <button
                        className="sidebar-link logout-button"
                        onClick={logout}
                    >
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>

                </div>

            </aside>

            <div className="dashboard-main">

                <header className="dashboard-header">
                    <span>My Workspace</span>
                    <ThemeToggle />
                </header>

                <main className="dashboard-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default DashboardLayout;