import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, Link } from "react-router-dom";

import {
    ArrowLeft,
    Copy,
    Check,
    RefreshCw,
    Activity
} from "lucide-react";

import api from "../api/axios";
import useSocketStore from "../store/socketStore";
import "../styles/inspector.css";

function EndpointDetails() {

    const { id } = useParams();

    const socket = useSocketStore((state) => state.socket);

    const [endpoint, setEndpoint] = useState(null);
    const [requests, setRequests] = useState([]);
    const [selectedRequest, setSelectedRequest] = useState(null);

    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [error, setError] = useState("");

    const [methodFilter, setMethodFilter] = useState("ALL");
    const [activeTab, setActiveTab] = useState("Body");
    const [copied, setCopied] = useState(false);

    const latestHistoryFetch = useRef(0);
    const latestEndpointFetch = useRef(0);
    const latestDetailFetch = useRef(0);

    const fetchData = useCallback(async () => {

        const endpointFetchId = ++latestEndpointFetch.current;
        const historyFetchId = ++latestHistoryFetch.current;

        setLoading(true);
        setError("");

        try {

            const [endpointResponse, requestsResponse] =
                await Promise.all([
                    api.get(`/endpoints/${id}`),
                    api.get(`/endpoints/${id}/requests`)
                ]);

            if (endpointFetchId === latestEndpointFetch.current) {
                setEndpoint(endpointResponse.data.data);
            }

            if (historyFetchId === latestHistoryFetch.current) {
                setRequests(requestsResponse.data.data);
            }

        } catch (error) {

            if (endpointFetchId === latestEndpointFetch.current) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load endpoint."
                );
            }

        } finally {

            if (endpointFetchId === latestEndpointFetch.current) {
                setLoading(false);
            }

        }

    }, [id]);

    useEffect(() => {

        setEndpoint(null);
        setRequests([]);
        setSelectedRequest(null);
        setDetailLoading(false);
        setMethodFilter("ALL");
        setActiveTab("Body");

        fetchData();

        return () => {
            latestEndpointFetch.current++;
            latestHistoryFetch.current++;
            latestDetailFetch.current++;
        };

    }, [fetchData]);

    // Refresh only request history without resetting the inspector
    const refreshRequests = useCallback(async () => {

        const fetchId = ++latestHistoryFetch.current;

        try {

            const response = await api.get(
                `/endpoints/${id}/requests`
            );

            if (fetchId === latestHistoryFetch.current) {
                setRequests(response.data.data);
            }

        } catch (error) {

            if (fetchId === latestHistoryFetch.current) {
                console.error(
                    "Unable to refresh requests:",
                    error.message
                );
            }

        }

    }, [id]);

    // Listen for incoming webhook events
    useEffect(() => {

        if (!socket) return;

        const handleWebhook = (data) => {

            if (String(data.endpointId) === id) {
                refreshRequests();
            }

        };

        const handleReconnect = () => {
            refreshRequests();
        };

        socket.on("webhook:received", handleWebhook);
        socket.on("connect", handleReconnect);

        if (socket.connected) {
            refreshRequests();
        }

        return () => {
            socket.off("webhook:received", handleWebhook);
            socket.off("connect", handleReconnect);
        };

    }, [socket, id, refreshRequests]);

    const selectRequest = async (requestId) => {

        const fetchId = ++latestDetailFetch.current;

        setDetailLoading(true);
        setSelectedRequest(null);
        setError("");
        setActiveTab("Body");

        try {

            const response = await api.get(
                `/endpoints/${id}/requests/${requestId}`
            );

            if (fetchId === latestDetailFetch.current) {
                setSelectedRequest(response.data.data);
            }

        } catch (error) {

            if (fetchId === latestDetailFetch.current) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load request details."
                );
            }

        } finally {

            if (fetchId === latestDetailFetch.current) {
                setDetailLoading(false);
            }

        }

    };

    const webhookUrl = endpoint
        ? `${import.meta.env.VITE_API_URL}/hooks/${endpoint.token}`
        : "";

    const copyUrl = async () => {

        if (!webhookUrl) return;

        try {

            await navigator.clipboard.writeText(webhookUrl);

            setCopied(true);

            setTimeout(() => {
                setCopied(false);
            }, 2000);

        } catch {
            setError("Unable to copy webhook URL.");
        }

    };

    const filteredRequests = requests.filter((request) => {

        return methodFilter === "ALL" ||
            request.method === methodFilter;

    });

    const formatContent = (content) => {

        if (content === null || content === undefined) {
            return "No content";
        }

        if (typeof content === "string") {
            return content;
        }

        return JSON.stringify(content, null, 2);

    };

    const getTabContent = () => {

        if (!selectedRequest) return "";

        if (activeTab === "Headers") {
            return formatContent(selectedRequest.headers);
        }

        if (activeTab === "Query") {
            return formatContent(selectedRequest.query);
        }

        return formatContent(selectedRequest.body);

    };

    return (
        <div>

            <Link to="/endpoints" className="back-link">
                <ArrowLeft size={16} />
                Back to endpoints
            </Link>

            {error && (
                <div className="alert alert-danger mt-3" role="alert">
                    {error}
                </div>
            )}

            {loading && !endpoint ? (

                <div className="text-center py-5">
                    <div className="spinner-border" role="status" />
                </div>

            ) : endpoint ? (

                <>
                    <div className="inspector-heading">

                        <div>

                            <h1 className="page-title">
                                {endpoint.name}
                            </h1>

                            <p className="page-subtitle">
                                Inspect incoming webhook requests.
                            </p>

                        </div>

                        <button
                            className="secondary-button"
                            onClick={fetchData}
                            disabled={loading || detailLoading}
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                    </div>

                    <div className="inspector-url">

                        <input
                            value={webhookUrl}
                            readOnly
                            aria-label="Webhook URL"
                            onFocus={(e) => e.target.select()}
                        />

                        <button
                            className="secondary-button"
                            onClick={copyUrl}
                        >

                            {copied
                                ? <Check size={16} />
                                : <Copy size={16} />}

                            {copied ? "Copied" : "Copy URL"}

                        </button>

                    </div>

                    <div className="inspector-grid">

                        <section className="request-list">

                            <div className="request-list-header">

                                <h3>Request history</h3>

                                <small>
                                    {filteredRequests.length} of{" "}
                                    {requests.length} loaded requests
                                </small>

                                <select
                                    className="form-select"
                                    value={methodFilter}
                                    aria-label="Filter by HTTP method"
                                    onChange={(e) =>
                                        setMethodFilter(e.target.value)
                                    }
                                >

                                    {[
                                        "ALL",
                                        "GET",
                                        "POST",
                                        "PUT",
                                        "PATCH",
                                        "DELETE",
                                        "HEAD",
                                        "OPTIONS"
                                    ].map((method) => (

                                        <option
                                            key={method}
                                            value={method}
                                        >
                                            {method === "ALL"
                                                ? "All methods"
                                                : method}
                                        </option>

                                    ))}

                                </select>

                            </div>

                            <div className="request-list-items">

                                {filteredRequests.length === 0 ? (

                                    <div className="request-empty">

                                        <Activity size={28} />

                                        <span>
                                            No matching requests
                                        </span>

                                    </div>

                                ) : (

                                    filteredRequests.map((request) => (

                                        <button
                                            key={request._id}
                                            disabled={detailLoading || loading}
                                            className={`request-item ${
                                                selectedRequest?._id === request._id
                                                    ? "selected"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                selectRequest(request._id)
                                            }
                                        >

                                            <span
                                                className={`http-method method-${request.method.toLowerCase()}`}
                                            >
                                                {request.method}
                                            </span>

                                            <small>
                                                {new Date(
                                                    request.createdAt
                                                ).toLocaleString()}
                                            </small>

                                        </button>

                                    ))

                                )}

                            </div>

                        </section>

                        <section className="request-detail">

                            {detailLoading ? (

                                <div className="request-empty">
                                    <div className="spinner-border" />
                                </div>

                            ) : selectedRequest ? (

                                <>
                                    <div className="request-detail-header">

                                        <span
                                            className={`http-method method-${selectedRequest.method.toLowerCase()}`}
                                        >
                                            {selectedRequest.method}
                                        </span>

                                        <h3>Request details</h3>

                                        <small>
                                            {new Date(
                                                selectedRequest.createdAt
                                            ).toLocaleString()}
                                        </small>

                                    </div>

                                    <div className="inspector-tabs">

                                        {["Body", "Headers", "Query"].map(
                                            (tab) => (

                                                <button
                                                    key={tab}
                                                    className={
                                                        activeTab === tab
                                                            ? "active"
                                                            : ""
                                                    }
                                                    onClick={() =>
                                                        setActiveTab(tab)
                                                    }
                                                >
                                                    {tab}
                                                </button>

                                            )
                                        )}

                                    </div>

                                    <pre className="request-content">
                                        {getTabContent()}
                                    </pre>

                                </>

                            ) : (

                                <div className="request-empty">

                                    <Activity size={36} />

                                    <h3>Select a request</h3>

                                    <span>
                                        Choose a captured request to
                                        inspect its details.
                                    </span>

                                </div>

                            )}

                        </section>

                    </div>

                </>

            ) : null}

        </div>
    );
}

export default EndpointDetails;