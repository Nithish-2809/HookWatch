# HookWatch

**A real-time webhook monitoring, debugging and inspection platform built using the MERN stack.**

HookWatch provides developers with a centralized workspace to capture, monitor and inspect incoming HTTP webhook requests without having to build dedicated webhook receivers for testing and debugging.

Developed as part of the Software Developer Intern technical assessment at Frigga Cloud Labs.

### Project Links

- **Live Application:** https://hook-watch-sage.vercel.app
- **Backend API:** https://hookwatch-backend-o629.onrender.com
- **GitHub Repository:** https://github.com/Nithish-2809/HookWatch

> The backend is hosted on Render's free instance. Initial requests may experience a delay due to cold starts.

---

## 1. Problem Statement

Modern applications frequently rely on webhooks to communicate with external services such as payment gateways, version control platforms, automation tools and notification systems.

During development, inspecting incoming webhook requests can become difficult because developers often need to:

- Create temporary backend endpoints.
- Manually log incoming requests.
- Inspect request headers and payloads through server logs.
- Repeatedly send requests to debug integrations.
- Maintain separate mechanisms for monitoring request activity.

These tasks introduce unnecessary development overhead, particularly when testing third-party integrations.

### Proposed Solution

HookWatch simplifies webhook debugging by allowing developers to generate unique public webhook endpoints and inspect incoming requests through a dedicated web interface.

Instead of creating a separate backend receiver for every integration, developers can create an endpoint within HookWatch, configure an external service to send requests to it and monitor incoming activity in real time.

---

## 2. Features and Functionality

### User Authentication

- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected application routes.
- Persistent login sessions.
- Handling of invalid and expired authentication tokens.

### Webhook Endpoint Management

- Create named webhook endpoints.
- Automatically generate unique public webhook URLs.
- Copy endpoint URLs for external integrations.
- View and manage previously created endpoints.
- Delete endpoints and their associated request history.
- Restrict endpoint management to the authenticated owner.

### Webhook Request Capture

HookWatch supports the following HTTP methods:

- GET
- POST
- PUT
- PATCH
- DELETE
- HEAD
- OPTIONS

Each captured request stores:

- HTTP method.
- Request headers.
- Request body.
- Query parameters.
- Request timestamp.
- Associated webhook endpoint.

JSON and plain-text request bodies are supported.

### Request Inspector

- View recent incoming requests.
- Filter captured requests by HTTP method.
- Inspect individual request details.
- View formatted JSON payloads.
- Inspect request headers and query parameters through separate tabs.
- Redact selected sensitive HTTP headers before storage.

### Real-Time Monitoring

Socket.IO enables real-time updates without requiring users to manually refresh the application.

When a webhook request is received:

1. The backend validates and stores the request.
2. A Socket.IO event is emitted to the endpoint owner's room.
3. The frontend receives the event.
4. The request history and dashboard statistics are refreshed.

Socket connections are authenticated using JWT, and notifications are isolated through user-specific rooms.

### Analytics Dashboard

The dashboard provides:

- Total webhook endpoints.
- Total captured requests.
- Requests received today in UTC.
- Request activity over the last seven days.
- HTTP method distribution.
- Real-time connection status.

### User Interface

- Responsive application layout.
- Light and dark themes.
- Loading and error states.
- Clipboard support for webhook URLs.
- Protected navigation.
- Manual refresh functionality.

---

## 3. Technologies Used

| Category | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| State Management | Zustand |
| Routing | React Router |
| HTTP Client | Axios |
| Real-Time Communication | Socket.IO |
| Authentication | JSON Web Tokens, bcrypt |
| UI Styling | Bootstrap, CSS |
| Data Visualization | Recharts |
| Icons | Lucide React |
| API Protection | Express Rate Limit, CORS |
| Testing | Node.js Test Runner, Supertest, Postman |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| AI Development Tool | Code0 VS Code Extension |

---

## 4. Application Architecture

HookWatch follows a client-server architecture with separate frontend and backend applications.

The frontend handles user interaction, application state and data visualization, while the backend manages authentication, business logic, webhook processing and database operations.

### System Architecture

```mermaid
flowchart TD
    U[Developer / User]
    E[External Service / Postman]
    F[React Frontend - Vercel]
    B[Express Backend - Render]
    A[Authentication Middleware]
    C[Webhook Capture Controller]
    S[Socket.IO Server]
    D[(MongoDB Atlas)]

    U --> F
    F -->|REST API Requests| B
    B --> A
    A -->|Protected Operations| D
    E -->|Incoming Webhook| C
    B --- C
    C -->|Store Request| D
    C -->|Emit Event After Storage| S
    S -->|Authenticated Real-Time Updates| F
    B -->|API Responses| F
```

### Backend Architecture

The backend separates responsibilities into dedicated layers:

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and HTTP methods |
| Controllers | Implement business logic and request processing |
| Models | Define MongoDB schemas and database constraints |
| Middleware | Authentication, validation and request protection |
| Configuration | Database connection and environment configuration |
| Server | Express initialization and Socket.IO integration |
| Tests | Automated API and database operation verification |

### Database Design

HookWatch uses three primary MongoDB collections.

```mermaid
erDiagram
    USER ||--o{ WEBHOOK_ENDPOINT : owns
    WEBHOOK_ENDPOINT ||--o{ WEBHOOK_REQUEST : captures

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        date createdAt
        date updatedAt
    }

    WEBHOOK_ENDPOINT {
        ObjectId _id PK
        ObjectId owner FK
        string name
        string token UK
        date createdAt
        date updatedAt
    }

    WEBHOOK_REQUEST {
        ObjectId _id PK
        ObjectId endpoint FK
        string method
        mixed headers
        mixed body
        mixed query
        date createdAt
        date updatedAt
    }
```

The data model establishes ownership between users and endpoints, while associating each captured request with its corresponding endpoint.

Database indexes support efficient endpoint lookup and chronological request history retrieval.

### Webhook Processing Workflow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Database
    participant ExternalService

    User->>Frontend: Create webhook endpoint
    Frontend->>Backend: Authenticated creation request
    Backend->>Database: Store endpoint and unique token
    Backend-->>Frontend: Return endpoint details
    Frontend-->>User: Display public webhook URL
    ExternalService->>Backend: Send HTTP webhook request
    Backend->>Backend: Validate request and redact headers
    Backend->>Database: Store captured request
    Backend-->>ExternalService: Return capture confirmation
    Backend-->>Frontend: Socket.IO notification
    Frontend->>Backend: Fetch updated request history
    Backend-->>Frontend: Return updated data
    Frontend-->>User: Display captured request
```

---

## 5. Core User Workflow

1. Register or log in to HookWatch.
2. Navigate to the Endpoints section.
3. Create a named webhook endpoint.
4. Copy the generated public webhook URL.
5. Configure an external application or use Postman to send requests to the URL.
6. Open the endpoint's request inspector.
7. Monitor incoming requests in real time.
8. Select a request to inspect its body, headers and query parameters.
9. View aggregated webhook activity through the dashboard.

---

## 6. Project Structure

```text
HookWatch/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── tests/
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   ├── .dockerignore
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── vercel.json
│   ├── .env.example
│   ├── .dockerignore
│   └── Dockerfile
│
├── docs/
│   ├── application/
│   ├── screenshots/
│   └── codezero-usage.md
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 7. Setup and Installation

### Prerequisites

- Node.js 24 recommended.
- npm.
- Git.
- MongoDB Atlas account or an accessible MongoDB instance.
- Docker and Docker Compose for containerized execution.

### Clone the Repository

```bash
git clone https://github.com/Nithish-2809/HookWatch.git
cd HookWatch
```

### Backend Setup

```bash
cd backend
npm ci
```

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
TEST_MONGO_URI=your_dedicated_test_database_connection_string
```

Start the development server:

```bash
npm run dev
```

The backend will be available at:

```text
http://localhost:5000
```

### Frontend Setup

Open another terminal from the project root.

```bash
cd frontend
npm ci
```

Create a `.env` file inside the frontend directory.

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

### Production Frontend Build

```bash
cd frontend
npm run build
```

The production build is generated inside the `dist` directory.

---

## 8. Running with Docker

HookWatch includes Dockerfiles for both the frontend and backend, along with a Docker Compose configuration.

The backend uses a Node.js container, while the frontend is built using Vite and served using a static file server.

### Start the Application

Configure the backend environment variables before starting the containers.

From the project root:

```bash
docker compose up --build -d
```

### Verify Running Containers

```bash
docker compose ps
```

### View Application Logs

```bash
docker compose logs -f
```

### Stop the Application

```bash
docker compose down
```

### Service Configuration

| Service | Port |
|---|---|
| React Frontend | 5173 |
| Express Backend | 5000 |
| MongoDB | External MongoDB instance |

MongoDB is hosted externally and is not created as a separate Docker Compose service.

---

## 9. Environment Variables

### Backend

| Variable | Purpose |
|---|---|
| `PORT` | Backend listening port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWT tokens |
| `CLIENT_URL` | Allowed frontend origin for CORS and Socket.IO |
| `TEST_MONGO_URI` | Dedicated database connection for automated testing |
| `NODE_ENV` | Application execution environment |

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

The frontend API URL should not contain a trailing slash or an additional `/api` suffix.

Sensitive backend credentials must remain in environment variables and should never be committed to version control or exposed through frontend environment variables.

---

## 10. API Documentation

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a user | No |
| POST | `/api/auth/login` | Authenticate a user | No |
| GET | `/api/auth/me` | Retrieve current user | Required |

### Webhook Endpoint Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/endpoints` | Create an endpoint |
| GET | `/api/endpoints` | List owned endpoints |
| GET | `/api/endpoints/:id` | Retrieve endpoint details |
| DELETE | `/api/endpoints/:id` | Delete endpoint and request history |

All endpoint management routes require JWT authentication.

### Request Inspection

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/endpoints/:id/requests` | Retrieve recent requests |
| GET | `/api/endpoints/:id/requests/:requestId` | Retrieve individual request details |

Both routes require authentication and endpoint ownership.

### Public Webhook Capture

| Method | Endpoint | Description |
|---|---|---|
| Supported HTTP methods | `/hooks/:token` | Capture incoming webhook requests |

The public capture route does not require JWT authentication. Its unique token identifies the destination endpoint.

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Retrieve dashboard analytics |

Authentication is required.

### Authentication Header

Protected routes require:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example Webhook Request

Replace `YOUR_ENDPOINT_TOKEN` with a token generated by HookWatch.

```bash
curl -X POST "https://hookwatch-backend-o629.onrender.com/hooks/YOUR_ENDPOINT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"event":"payment.success","orderId":"ORD-1024","amount":1499}'
```

The captured request will appear in the corresponding endpoint's request history.

### Example Successful Response

```json
{
  "success": true,
  "message": "Webhook request captured",
  "data": {
    "requestId": "generated-request-id"
  }
}
```

### HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful operation |
| 201 | Resource created |
| 400 | Invalid request or malformed input |
| 401 | Missing or invalid authentication |
| 404 | Resource not found |
| 405 | Unsupported HTTP method |
| 409 | Duplicate resource conflict |
| 413 | Request payload too large |
| 415 | Unsupported content type |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

---

## 11. Validation, Security and Code Quality

The application incorporates the following measures to improve reliability and maintainability.

### Authentication and Authorization

- Passwords are hashed using bcrypt.
- JWT tokens protect private API routes.
- Endpoint ownership is validated before accessing or deleting resources.
- Socket.IO connections require authentication.
- Real-time notifications are isolated using user-specific rooms.

### Request Validation

- Email and password validation.
- Endpoint name validation.
- MongoDB ObjectId validation.
- HTTP method validation.
- Request content-type validation.
- JSON and plain-text payload size limits of 1 MB.
- Basic rate limiting on public webhook routes.

### Data Protection

- Selected sensitive headers are redacted before database storage.
- Webhook endpoint tokens are generated using cryptographically secure random bytes.
- Backend credentials are managed through environment variables.
- CORS restricts browser access to the configured frontend origin.

### Maintainability

- Separation of routes, controllers, models and middleware.
- Reusable frontend components.
- Centralized Axios configuration.
- Zustand stores for authentication, theme and socket state.
- Consistent API response structures.
- Database indexes for frequently queried fields.
- Centralized handling of common server errors.
- Protection against stale frontend responses during asynchronous data fetching.

These measures provide a practical security and maintainability baseline appropriate for the assessment's MVP scope.

---

## 12. Testing and Debugging

Testing was performed using automated API tests, Postman, browser developer tools and manual end-to-end verification.

### Automated API Testing

The backend includes 16 automated integration tests using the Node.js test runner and Supertest.

The test suite covers:

- User registration and duplicate account handling.
- Login and authentication.
- Protected API access.
- Endpoint creation.
- JSON and plain-text webhook capture.
- Invalid webhook tokens.
- Request history retrieval.
- Individual request inspection.
- Sensitive header redaction.
- Unsupported content types.
- Cross-user access restrictions.
- Dashboard statistics.
- Endpoint deletion and associated request cleanup.

Run the test suite:

```bash
cd backend
npm test
```

A dedicated test database is used to isolate automated testing from application data.

**Warning:** The test suite performs database cleanup. Never configure it to use a production database.

### Manual and Production Testing

| Workflow | Verification |
|---|---|
| Authentication | Registration, login and session handling |
| Endpoint management | Creation, retrieval and deletion |
| Webhook capture | HTTP requests using Postman |
| Request inspection | Body, headers and query parameters |
| Real-time updates | Socket.IO notifications and frontend refresh |
| Dashboard | Request counts and analytics charts |
| Themes | Light and dark mode |
| Docker | Frontend and backend container execution |
| Deployment | Vercel frontend and Render backend integration |

Production functionality, including Socket.IO communication, was manually verified after deployment.

### Issues Identified and Resolved

| Issue | Resolution |
|---|---|
| Frontend Docker dependency installation failed | Synchronized package dependencies and lock file |
| Docker container name conflict | Removed conflicting standalone containers before starting Compose |
| Frontend returned an empty response in Docker | Aligned the static server's listening port with Docker port mappings |
| Production login returned HTTP 404 | Corrected the frontend API base URL and redeployed the application |
| Direct navigation to frontend routes | Configured Vercel SPA routing |
| Frontend and backend communication | Configured the deployed frontend origin in backend CORS settings |

These issues were investigated using application logs, Docker logs and browser developer tools.

---

## 13. Application Screenshots

### Authentication

![HookWatch Login](docs/application/login.png)

### Dashboard

![HookWatch Dashboard](docs/application/dashboard.png)

### Dark Mode

![HookWatch Dark Mode](docs/application/dark-mode.png)

### Webhook Request Inspector

![HookWatch Request Inspector](docs/application/request-inspector.png)

---

## 14. AI-Assisted Development Using Code0

Code0 was used as an AI-assisted development and code review tool throughout the implementation of HookWatch.

**Extension:** https://marketplace.visualstudio.com/items?itemName=frigga.code0

The extension assisted with understanding the application structure, reviewing implementation decisions, identifying potential issues and improving code quality.

Rather than accepting generated suggestions automatically, I reviewed each recommendation against the existing implementation, application requirements and MVP scope.

### Activity 1 — Database Schema Review

**Task:** Review the user, webhook endpoint and webhook request models.

**How Code0 helped:**

- Identified opportunities to improve schema validation.
- Suggested constraints for email addresses, endpoint names and HTTP methods.
- Highlighted security considerations related to password storage and endpoint tokens.

**Independent verification:**

I reviewed the Mongoose schemas and authentication controllers to ensure validation was implemented at the appropriate layers. I also checked that password hashing and token generation were handled correctly.

**Outcome:**

Improved schema constraints and retained a straightforward data model without introducing unnecessary collections or infrastructure.

### Activity 2 — Webhook Capture and API Review

**Task:** Review the public webhook capture mechanism and request-processing logic.

**How Code0 helped:**

- Identified additional sensitive headers that could be redacted.
- Suggested returning a captured request identifier.
- Highlighted payload handling and API protection considerations.

**Independent verification:**

I checked the Express middleware execution order, request parsing behavior, supported HTTP methods and database storage logic. Relevant API behavior was verified through integration tests and Postman.

**Outcome:**

Expanded sensitive-header redaction, improved response consistency and introduced explicit handling of unsupported request content types.

### Activity 3 — Socket.IO Security Review

**Task:** Review authentication, event delivery and user isolation in the real-time communication layer.

**How Code0 helped:**

- Highlighted potential authentication and event-handling concerns.
- Suggested reviewing socket connection validation and notification delivery.

**Independent verification:**

I examined the Socket.IO handshake authentication, JWT verification, user-specific room assignment and the order of database storage and event emission.

Recommendations that conflicted with the existing authentication mechanism were rejected.

**Outcome:**

Improved defensive handling of socket authentication and isolated event emission failures from successful webhook capture operations.

Real-time functionality was subsequently verified in the deployed application.

### Activity 4 — Frontend Authentication Review

**Task:** Review frontend authentication, API configuration and session handling.

**How Code0 helped:**

- Highlighted potential environment configuration problems.
- Suggested improvements to authentication failure handling.
- Identified areas where frontend error handling could be strengthened.

**Independent verification:**

I reviewed Zustand authentication state, Axios interceptors, React Router protection and the backend authentication response format.

Suggestions that incorrectly interpreted the existing state-management implementation were not adopted.

**Outcome:**

Introduced explicit handling of missing API configuration and improved authentication reliability.

### Activity 5 — Final Integration and Reliability Review

**Task:** Review the integrated frontend and backend before production deployment.

**How Code0 helped:**

- Highlighted authentication expiry and environment configuration considerations.
- Reviewed communication between frontend components and backend APIs.
- Identified potential integration issues.

**Independent verification:**

I compared the recommendations with the implemented API routes, Axios configuration, authentication middleware and Socket.IO event flow.

Incorrect or redundant recommendations were rejected after reviewing the existing implementation.

**Outcome:**

Improved handling of expired authentication tokens and clarified environment configuration requirements before deployment.

### AI Development Experience

Code0 was useful as an additional code review and development assistance mechanism. However, its recommendations were not always consistent with the application's existing architecture.

Some suggestions duplicated already implemented functionality, misunderstood API configuration or proposed unnecessary complexity for the MVP.

This experience reinforced the importance of:

- Understanding the implementation before accepting AI-generated changes.
- Evaluating recommendations against actual application requirements.
- Independently validating API behavior.
- Testing changes rather than assuming correctness.
- Maintaining responsibility for architectural and implementation decisions.

The complete Code0 development activity log, including additional review work, is available here:

[Detailed Code0 Usage Documentation](docs/codezero-usage.md)

---

## 15. Deployment

HookWatch is deployed using separate frontend and backend hosting services.

| Component | Hosting Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render using Docker |
| Database | MongoDB Atlas |

The frontend communicates with the backend through HTTPS REST APIs and authenticated Socket.IO connections.

Vercel is configured to support client-side React Router navigation, while Render builds and runs the backend using its Dockerfile.

Docker Compose is provided for reproducible local application execution.

---

## 16. Known Limitations

HookWatch was developed as a focused MVP within the assessment timeframe.

The following limitations are intentional or remain areas for future improvement:

- The request inspector retrieves the latest 50 requests per endpoint.
- Request body capture currently supports JSON and plain text rather than arbitrary binary or multipart payloads.
- Public webhook capture uses endpoint tokens rather than provider-specific signature verification.
- Rate limiting uses an in-memory mechanism and is not distributed across multiple backend instances.
- Reverse proxy configuration must be considered when deploying IP-based rate limiting.
- Captured requests do not currently have an automatic retention or expiration policy.
- Header redaction covers selected sensitive headers but does not guarantee removal of sensitive information from arbitrary request bodies or query parameters.
- Webhook replay and forwarding are outside the current MVP scope.
- Endpoint deletion and associated request cleanup are separate database operations rather than a single transaction.
- Render's free hosting instance may introduce cold-start delays and temporary connection interruptions.

The application is intended primarily for development, testing and webhook debugging rather than handling confidential production workloads.

---

## 17. Future Enhancements

Potential improvements beyond the current assessment scope include:

- Webhook replay and forwarding.
- Pagination and advanced request filtering.
- Configurable request retention policies.
- Provider-specific webhook signature verification.
- Distributed rate limiting.
- Request export functionality.
- Improved monitoring and operational observability.

These features were intentionally excluded from the initial implementation to prioritize core functionality, maintainability and reliable delivery.

---

## 18. Author

**Mendu Nithish Reddy**

B.Tech — Computer Science and Engineering

Mahatma Gandhi Institute of Technology, Hyderabad

GitHub: https://github.com/Nithish-2809

Developed for the Software Developer Intern technical assessment at Frigga Cloud Labs.