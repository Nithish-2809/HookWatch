import { useEffect, useState, useCallback, useRef } from "react";

import {
    Webhook,
    Activity,
    CalendarDays,
    RefreshCw
} from "lucide-react";

import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import api from "../api/axios";
import useSocketStore from "../store/socketStore";
import "../styles/dashboard.css";

const METHOD_COLORS = {
    GET: "#22c55e",
    POST: "#3b82f6",
    PUT: "#f59e0b",
    PATCH: "#8b5cf6",
    DELETE: "#ef4444",
    HEAD: "#64748b",
    OPTIONS: "#06b6d4"
};

function Dashboard() {

    const socket = useSocketStore((state) => state.socket);

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const latestFetch = useRef(0);

    const fetchStats = useCallback(async () => {

        const fetchId = ++latestFetch.current;

        setLoading(true);
        setError("");

        try {
            const response = await api.get("/dashboard/stats");

            if (fetchId === latestFetch.current) {
                setStats(response.data.data);
            }

        } catch (error) {

            if (fetchId === latestFetch.current) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load dashboard statistics."
                );
            }

        } finally {

            if (fetchId === latestFetch.current) {
                setLoading(false);
            }

        }

    }, []);

    useEffect(() => {

        fetchStats();

        return () => {
            latestFetch.current++;
        };

    }, [fetchStats]);

    // Refresh statistics when a webhook arrives
    useEffect(() => {

        if (!socket) return;

        const handleWebhook = () => {
            fetchStats();
        };

        socket.on("webhook:received", handleWebhook);
        socket.on("connect", handleWebhook);

        if (socket.connected) {
            fetchStats();
        }

        return () => {
            socket.off("webhook:received", handleWebhook);
            socket.off("connect", handleWebhook);
        };

    }, [socket, fetchStats]);

    const cards = [
        {
            label: "Total endpoints",
            value: stats?.totalEndpoints ?? 0,
            Icon: Webhook
        },
        {
            label: "Total requests",
            value: stats?.totalRequests ?? 0,
            Icon: Activity
        },
        {
            label: "Requests today (UTC)",
            value: stats?.requestsToday ?? 0,
            Icon: CalendarDays
        }
    ];

    return (
        <div>

            <div className="dashboard-title-row">

                <div>
                    <h1 className="page-title">Dashboard</h1>

                    <p className="page-subtitle">
                        Monitor your webhook activity.
                    </p>
                </div>

                <button
                    className="dashboard-refresh"
                    onClick={fetchStats}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {loading && !stats ? (

                <div className="text-center py-5">

                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">
                            Loading...
                        </span>
                    </div>

                </div>

            ) : stats ? (

                <>
                    <div className="stats-grid">

                        {cards.map(({ label, value, Icon }) => (

                            <div className="stat-card" key={label}>

                                <div className="stat-header">

                                    <span>{label}</span>

                                    <div className="stat-icon">
                                        <Icon size={20} />
                                    </div>

                                </div>

                                <h2>{value.toLocaleString()}</h2>

                            </div>

                        ))}

                    </div>

                    <div className="charts-grid">

                        <div className="chart-card">

                            <h3>Request activity</h3>
                            <p>Last 7 days · UTC</p>

                            <div className="chart-container">

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <LineChart data={stats.activity}>

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="var(--border-color)"
                                            vertical={false}
                                        />

                                        <XAxis
                                            dataKey="date"
                                            tickFormatter={(date) =>
                                                date.slice(5)
                                            }
                                            stroke="var(--text-secondary)"
                                            fontSize={12}
                                        />

                                        <YAxis
                                            allowDecimals={false}
                                            stroke="var(--text-secondary)"
                                            fontSize={12}
                                            width={35}
                                        />

                                        <Tooltip
                                            contentStyle={{
                                                background: "var(--bg-secondary)",
                                                border: "1px solid var(--border-color)",
                                                borderRadius: "8px"
                                            }}
                                            labelStyle={{
                                                color: "var(--text-primary)"
                                            }}
                                        />

                                        <Line
                                            type="monotone"
                                            dataKey="count"
                                            name="Requests"
                                            stroke="#3b82f6"
                                            strokeWidth={2.5}
                                            dot={{ r: 3 }}
                                            activeDot={{ r: 5 }}
                                        />

                                    </LineChart>

                                </ResponsiveContainer>

                            </div>

                        </div>

                        <div className="chart-card">

                            <h3>HTTP method distribution</h3>
                            <p>All captured requests</p>

                            <div className="chart-container">

                                {stats.methodDistribution.length === 0 ? (

                                    <div className="chart-empty">

                                        <Activity size={32} />

                                        <span>
                                            No requests captured yet
                                        </span>

                                    </div>

                                ) : (

                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >

                                        <PieChart>

                                            <Pie
                                                data={stats.methodDistribution}
                                                dataKey="count"
                                                nameKey="method"
                                                innerRadius={55}
                                                outerRadius={85}
                                                paddingAngle={3}
                                                stroke="none"
                                            >

                                                {stats.methodDistribution.map(
                                                    (item) => (
                                                        <Cell
                                                            key={item.method}
                                                            fill={
                                                                METHOD_COLORS[item.method] ||
                                                                "#94a3b8"
                                                            }
                                                        />
                                                    )
                                                )}

                                            </Pie>

                                            <Tooltip
                                                contentStyle={{
                                                    background: "var(--bg-secondary)",
                                                    border: "1px solid var(--border-color)",
                                                    borderRadius: "8px"
                                                }}
                                                itemStyle={{
                                                    color: "var(--text-primary)"
                                                }}
                                            />

                                            <Legend />

                                        </PieChart>

                                    </ResponsiveContainer>

                                )}

                            </div>

                        </div>

                    </div>

                </>

            ) : null}

        </div>
    );
}

export default Dashboard;