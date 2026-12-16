# My Experience with CodeZero

While developing HookWatch, I used CodeZero alongside my regular development workflow to review my code, identify potential issues and improve the application.

Rather than accepting every suggestion, I evaluated whether each change was necessary for the project and made decisions based on the MVP requirements and the available time.

## Activity 1 — Reviewing Database Models

**Date:** 15 December 2026  


After creating the three Mongoose models (`User`, `WebhookEndpoint` and `WebhookRequest`), I asked CodeZero to review their structure, relationships, indexes, validations and potential security issues.

### What CodeZero suggested

CodeZero went through all three model files and identified a few areas for improvement:

- Missing email format validation.
- Missing length restrictions on the user's name.
- Missing validation for supported HTTP methods.
- Password hashing and password strength validation.
- Secure generation of webhook tokens.
- Request payload size restrictions.
- Automatic deletion of older webhook requests using a TTL index.

### My approach

I found the suggestions regarding email validation, name length and HTTP method validation useful and decided to include them in the schemas.

Password hashing, secure token generation and payload size restrictions were already part of my implementation plan. I decided to handle them in the respective controllers and middleware instead of adding unnecessary logic to the models.

I also decided not to implement automatic request deletion using a TTL index at this stage, since retaining request history is part of the application's functionality.

### What I learned

This review helped me identify some missing validations early in development. It also reinforced the importance of evaluating AI-generated suggestions instead of accepting every recommendation blindly.

### Verification

The selected schema changes will be verified by testing invalid email addresses and unsupported HTTP methods.

### Screenshot

![CodeZero database model review](screenshots/01-schema-review.png)


## Activity 2 — Reviewing Webhook Request Capture

**Date:** 15 December 2026  
**Agent used:** Code-Zero

After implementing webhook request capture and request history APIs, I asked CodeZero to review the implementation, particularly payload handling, middleware ordering, endpoint ownership, security and rate limiting.

### What CodeZero suggested

- Change the position of the CORS middleware.
- Support additional payload formats using a raw body parser.
- Implement endpoint-based rate limiting.
- Expand the list of sensitive headers being redacted.
- Return the captured request ID in the response.
- Consider webhook signature verification.

CodeZero also confirmed that the endpoint ownership checks were implemented correctly.

### My approach

I found the suggestions regarding sensitive header redaction and returning the captured request ID useful and decided to implement them.

I retained the existing CORS middleware ordering because external services such as GitHub send server-side HTTP requests and are not affected by browser CORS restrictions. The existing ordering also allows HookWatch to capture OPTIONS requests.

I kept IP-based rate limiting instead of replacing it with token-based rate limiting, since changing tokens could otherwise bypass the limit.

Since the current version of HookWatch is intended to support JSON and plain-text payloads, I decided against introducing additional payload parsers. Instead, I added validation to reject unsupported content types explicitly.

### What I learned

This review helped me understand the difference between browser-based requests and server-to-server webhook communication. It also highlighted the importance of considering how security recommendations behave in practice before implementing them.

Not every issue identified by an AI tool necessarily requires a change, especially when some implementation decisions are intentional.

### Verification

The updated implementation will be tested using Postman to verify sensitive header redaction, request ID generation and unsupported content-type handling.

### Screenshot

![CodeZero webhook capture review](screenshots/02-webhook-capture.png)

### Activity 3 — Socket.IO Authentication and Security Review

**Purpose:** Review the security and reliability of the real-time webhook notification system.

**Files reviewed:**
- `server.js`
- `controllers/webhookRequest.controller.js`
- Existing JWT authentication logic

**How CodeZero helped:**

I used CodeZero to review socket authentication, user-specific rooms, event delivery, sensitive information exposure and error handling.

The review confirmed that user rooms were correctly isolated, events were emitted after successful database storage, and event payloads contained only essential metadata.

**Suggestions accepted:**
- Add error handling around Socket.IO event emission so notification failures do not affect successful webhook capture.

**Additional improvement:**
- Use optional chaining when accessing socket authentication data.

**Suggestions rejected:**
- Changing the existing Socket.IO authentication mechanism.
- Passing the JWT signing secret through an authentication option.
- Moving CORS middleware before the public webhook routes.
- Replacing IP-based rate limiting with endpoint-token-based rate limiting.

These suggestions were rejected after evaluating their technical correctness and compatibility with the existing architecture.

**Verification:** Pending automated REST API regression testing and independent Socket.IO authentication and room-isolation testing.

![CodeZero socket security review](screenshots/03-socket-security.png)

## Activity 4 — Frontend Authentication Review

**Objective:** Review the frontend authentication flow, JWT handling, protected routes, form validation and error handling.

**How CodeZero helped:**

CodeZero reviewed the authentication-related components and identified potential issues involving authentication loading states, token expiration, environment configuration and form validation.

**Suggestions accepted:**

- Added explicit validation for the frontend API environment variable to prevent incorrectly configured API requests.
- Identified graceful handling of expired JWT sessions as a potential improvement for final integration.

**Suggestions not adopted:**

- Changing the initial authentication loading state, since it prevents premature redirects during session verification.
- Removing the authentication effect dependency, since the Zustand action reference is stable.
- Using `process.env` instead of Vite's `import.meta.env`.
- Redirecting directly to the dashboard after registration, since registration does not issue an authentication token.
- Adding redundant validation and loading-state logic already handled by the existing implementation.

**Verification:**

The existing authentication flow was manually tested before the review and confirmed working. The environment configuration improvement will be verified by testing with and without the required environment variable.

**Outcome:**

The review helped identify a configuration improvement and reinforced the importance of independently evaluating AI-generated suggestions rather than applying them automatically.

![CodeZero frontend authentication review](screenshots/04-frontend-auth-review.png)

## Activity 5 — Endpoint Management and Request Inspector Review

**Tool:** CodeZero VS Code Extension

**Objective:** Review the endpoint management and request inspector implementation for state management issues, validation, clipboard functionality, error handling and responsive design.

**Files reviewed:**
- `Endpoints.jsx`
- `EndpointDetails.jsx`
- `endpoints.css`
- `inspector.css`
- Supporting authentication and configuration files

**How CodeZero helped:**

CodeZero reviewed the frontend implementation and identified several potential issues related to API routing, response handling, input validation and clipboard operations.

**Suggestions selected for implementation:**
- Explicit endpoint name length validation.
- Defensive checks before copying webhook URLs.

**Suggestions rejected:**
- Adding `/api` to individual API calls, since the Axios base URL already includes it.
- Changing the response data structure, since the existing implementation matches the backend API contract.
- Replacing the native deletion confirmation, since it is sufficient for the MVP.
- Adding duplicate accessibility CSS already provided by Bootstrap.
- Modifying the existing authentication state management without a demonstrated issue.

**Independent verification:**

I compared the suggestions against the Axios configuration, backend response contracts and existing frontend implementation. Endpoint management and request inspection were manually tested before the review. Regression testing of the selected improvements is pending.

**Outcome:**

The review helped identify small defensive improvements while avoiding unnecessary changes to working functionality.

**Review duration:** 2 minutes 52 seconds.

**Screenshot:**

![Request Inspector Review](screenshots/05-request-inspector-review.png)


## Activity 6 — Final Integration Review

**Tool:** CodeZero VS Code Extension

**Objective:** Conduct a final review of HookWatch's frontend and backend integration, authentication, real-time communication, error handling and deployment readiness.

**How CodeZero helped:**

CodeZero reviewed the application's API contracts, JWT authentication, Socket.IO configuration, asynchronous state management, webhook validation and environment configuration.

The review highlighted the importance of handling expired authentication tokens and documenting production environment variables.

**Suggestions selected for implementation:**
- Graceful handling of expired or invalid JWTs during protected API requests.
- Explicit documentation of required environment variables during deployment.

**Suggestions rejected or already addressed:**
- Adding duplicate API route prefixes.
- Changing the existing backend response structure.
- Replacing the working Socket.IO authentication middleware.
- Changing CORS middleware placement, which is intentional for webhook capture.
- Modifying the existing authentication initialization flow.
- Adding redundant socket emission error handling.
- Introducing CSRF tokens into the current Bearer-token authentication flow.
- Changing asynchronous request handling that already uses request counters to prevent stale responses.

**Independent verification:**

I compared the findings against the existing implementation and backend API contracts. The core application and real-time functionality were manually tested before the review. Final regression testing, including expired-token handling, is pending.

**Outcome:**

The review helped identify a session-handling improvement and deployment configuration requirements while avoiding unnecessary changes to working functionality.

**Review duration:** 57 seconds.

**Screenshot:**

![Final Integration Review](screenshots/06-final-integration-review.png)
