import { useParams, Link } from "react-router-dom";

function EndpointDetails() {
    const { id } = useParams();

    return (
        <div>
            <Link to="/endpoints">
                Back to endpoints
            </Link>

            <h1 className="page-title mt-3">
                Request History
            </h1>

            <p className="page-subtitle">
                Endpoint ID: {id}
            </p>
        </div>
    );
}

export default EndpointDetails;