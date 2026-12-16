import { NavLink, Outlet } from "react-router-dom";
import {
    Webhook,
    LayoutDashboard,
    LogOut,
    CircleUserRound
} from "lucide-react";

import { useEffect } from "react";
import useSocketStore from "../store/socketStore";
import useAuthStore from "../store/authStore";
import ThemeToggle from "./ThemeToggle";
import "../styles/layout.css";

function DashboardLayout() {

    const { user, logout, token } = useAuthStore();

    const connectSocket = useSocketStore(
        (state) => state.connectSocket
    );

    const disconnectSocket = useSocketStore(
        (state) => state.disconnectSocket
    );

    const connected = useSocketStore(
        (state) => state.connected
    );

    useEffect(() => {

        connectSocket(token);

        return () => {
            disconnectSocket();
        };

    }, [token, connectSocket, disconnectSocket]);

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

                    <NavLink
                        to="/dashboard"
                        className="sidebar-link"
                    >
                        <LayoutDashboard size={19} />
                        <span>Dashboard</span>
                    </NavLink>

                    <NavLink
                        to="/endpoints"
                        className="sidebar-link"
                    >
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

                    <div className="header-actions">

                        <div className="socket-status">

                            <span
                                className={`socket-dot ${
                                    connected ? "online" : ""
                                }`}
                            />

                            {connected ? "Live" : "Offline"}

                        </div>

                        <ThemeToggle />

                    </div>

                </header>

                <main className="dashboard-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default DashboardLayout;