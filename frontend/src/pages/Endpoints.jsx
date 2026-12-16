import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Webhook,
    Copy,
    Check,
    Trash2,
    ArrowRight,
    X
} from "lucide-react";

import api from "../api/axios";
import "../styles/endpoints.css";

function Endpoints() {
    const navigate = useNavigate();

    const [endpoints, setEndpoints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [copiedId, setCopiedId] = useState(null);

    const fetchEndpoints = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/endpoints");
            setEndpoints(response.data.data);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load endpoints."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEndpoints();
    }, []);

    const createEndpoint = async (e) => {
        e.preventDefault();
        setError("");

        if (!name.trim()) {
            setError("Endpoint name is required.");
            return;
        }

        setCreating(true);

        try {
            const response = await api.post("/endpoints", {
                name: name.trim()
            });

            setEndpoints((previous) => [
                response.data.data,
                ...previous
            ]);

            setName("");
            setShowForm(false);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create endpoint."
            );
        } finally {
            setCreating(false);
        }
    };

    const deleteEndpoint = async (endpoint) => {
        const confirmed = window.confirm(
            `Delete "${endpoint.name}" and all its captured requests?`
        );

        if (!confirmed) return;

        setDeletingId(endpoint._id);
        setError("");

        try {
            await api.delete(`/endpoints/${endpoint._id}`);

            setEndpoints((previous) =>
                previous.filter((item) => item._id !== endpoint._id)
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete endpoint."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const getWebhookUrl = (endpoint) => {
        return `${import.meta.env.VITE_API_URL}/hooks/${endpoint.token}`;
    };

    const copyUrl = async (endpoint) => {
        try {
            await navigator.clipboard.writeText(
                getWebhookUrl(endpoint)
            );

            setCopiedId(endpoint._id);

            setTimeout(() => {
                setCopiedId((current) =>
                    current === endpoint._id ? null : current
                );
            }, 2000);
        } catch {
            setError("Unable to copy URL. Please copy it manually.");
        }
    };

    return (
        <div>

            <div className="endpoints-heading">
                <div>
                    <h1 className="page-title">
                        Webhook Endpoints
                    </h1>

                    <p className="page-subtitle">
                        Create and manage your webhook endpoints.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={() => setShowForm(true)}
                    disabled={loading || showForm}
                >
                    <Plus size={18} />
                    New endpoint
                </button>
            </div>

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {showForm && (
                <div className="endpoint-create-card">

                    <div className="endpoint-create-header">
                        <h3>Create endpoint</h3>

                        <button
                            className="endpoint-icon-button"
                            aria-label="Close form"
                            disabled={creating}
                            onClick={() => {
                                setShowForm(false);
                                setName("");
                            }}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={createEndpoint}>

                        <label
                            htmlFor="endpointName"
                            className="form-label"
                        >
                            Endpoint name
                        </label>

                        <input
                            id="endpointName"
                            className="form-control"
                            placeholder="e.g. github-notifications"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            maxLength={100}
                            required
                            autoFocus
                        />

                        <small className="endpoint-help">
                            A unique webhook URL will be generated automatically.
                        </small>

                        <div className="endpoint-form-actions">

                            <button
                                type="button"
                                className="secondary-button"
                                disabled={creating}
                                onClick={() => {
                                    setShowForm(false);
                                    setName("");
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={creating}
                            >
                                {creating ? "Creating..." : "Create endpoint"}
                            </button>

                        </div>

                    </form>

                </div>
            )}

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">
                            Loading...
                        </span>
                    </div>
                </div>
            ) : endpoints.length === 0 ? (
                <div className="endpoints-empty">

                    <Webhook size={42} />

                    <h3>No endpoints yet</h3>

                    <p>
                        Create your first endpoint to start
                        capturing webhook requests.
                    </p>

                    <button
                        className="primary-button"
                        onClick={() => setShowForm(true)}
                        disabled={showForm}
                    >
                        <Plus size={17} />
                        Create endpoint
                    </button>

                </div>
            ) : (
                <div className="endpoints-grid">

                    {endpoints.map((endpoint) => (
                        <div
                            className="endpoint-card"
                            key={endpoint._id}
                        >

                            <div className="endpoint-card-header">

                                <div className="endpoint-symbol">
                                    <Webhook size={22} />
                                </div>

                                <div className="endpoint-info">
                                    <h3>{endpoint.name}</h3>

                                    <small>
                                        Created{" "}
                                        {new Date(
                                            endpoint.createdAt
                                        ).toLocaleDateString()}
                                    </small>
                                </div>

                                <button
                                    className="endpoint-icon-button delete-button"
                                    title="Delete endpoint"
                                    aria-label={`Delete ${endpoint.name}`}
                                    disabled={deletingId !== null}
                                    onClick={() => deleteEndpoint(endpoint)}
                                >
                                    <Trash2 size={17} />
                                </button>

                            </div>

                            <div className="endpoint-url">

                                <input
                                    value={getWebhookUrl(endpoint)}
                                    readOnly
                                    aria-label="Webhook URL"
                                    onFocus={(e) => e.target.select()}
                                />

                                <button
                                    className="endpoint-icon-button"
                                    title="Copy webhook URL"
                                    aria-label="Copy webhook URL"
                                    onClick={() => copyUrl(endpoint)}
                                >
                                    {copiedId === endpoint._id
                                        ? <Check size={17} color="#22c55e" />
                                        : <Copy size={17} />}
                                </button>

                            </div>

                            <div className="endpoint-card-footer">

                                <button
                                    className="view-requests-button"
                                    onClick={() =>
                                        navigate(`/endpoints/${endpoint._id}`)
                                    }
                                >
                                    View requests
                                    <ArrowRight size={16} />
                                </button>

                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default Endpoints;