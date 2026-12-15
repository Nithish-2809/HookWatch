import "dotenv/config";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";

process.env.NODE_ENV = "test";

const { default: app } = await import("../server.js");

let token;
let endpointId;
let webhookToken;
let requestId;
let connected = false;

const email = `test-${Date.now()}@example.com`;
const password = "Test@1234";

before(async () => {
    if (!process.env.TEST_MONGO_URI) {
        throw new Error("TEST_MONGO_URI is required");
    }

    await mongoose.connect(process.env.TEST_MONGO_URI, {
        dbName: "hookwatch_test"
    });

    connected = true;
});

after(async () => {
    if (connected) {
        try {
            await mongoose.connection.dropDatabase();
        } finally {
            await mongoose.disconnect();
        }
    }
});

test("Register a new user", async () => {
    const res = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            email,
            password
        });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
});

test("Reject duplicate registration", async () => {
    const res = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            email,
            password
        });

    assert.equal(res.status, 409);
});

test("Login successfully", async () => {
    const res = await request(app)
        .post("/api/auth/login")
        .send({ email, password });

    assert.equal(res.status, 200);

    token = res.body.data.token;

    assert.ok(token);
});

test("Reject unauthorized endpoint access", async () => {
    const res = await request(app)
        .get("/api/endpoints");

    assert.equal(res.status, 401);
});

test("Create a webhook endpoint", async () => {
    const res = await request(app)
        .post("/api/endpoints")
        .set("Authorization", `Bearer ${token}`)
        .send({
            name: "Test Webhook"
        });

    assert.equal(res.status, 201);

    endpointId = res.body.data._id;
    webhookToken = res.body.data.token;

    assert.ok(endpointId);
    assert.ok(webhookToken);
});

test("Capture a JSON webhook request", async () => {
    const res = await request(app)
        .post(`/hooks/${webhookToken}?source=test`)
        .set("Authorization", "Bearer secret-value")
        .send({
            event: "issue.opened"
        });

    assert.equal(res.status, 200);

    requestId = res.body.data.requestId;

    assert.ok(requestId);
});

test("Capture a plain-text webhook request", async () => {
    const res = await request(app)
        .post(`/hooks/${webhookToken}`)
        .set("Content-Type", "text/plain")
        .send("Hello HookWatch");

    assert.equal(res.status, 200);
});

test("Reject an invalid webhook token", async () => {
    const res = await request(app)
        .post("/hooks/invalid-token")
        .send({ event: "test" });

    assert.equal(res.status, 404);
});

test("Retrieve captured request history", async () => {
    const res = await request(app)
        .get(`/api/endpoints/${endpointId}/requests`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 2);
});

test("Inspect an individual webhook request", async () => {
    const res = await request(app)
        .get(
            `/api/endpoints/${endpointId}/requests/${requestId}`
        )
        .set("Authorization", `Bearer ${token}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.data.method, "POST");
    assert.equal(res.body.data.body.event, "issue.opened");
    assert.equal(res.body.data.query.source, "test");

    assert.equal(
        res.body.data.headers.authorization,
        "[REDACTED]"
    );
});

test("Reject unsupported payload format", async () => {
    const res = await request(app)
        .post(`/hooks/${webhookToken}`)
        .set("Content-Type", "application/xml")
        .send("<event>test</event>");

    assert.equal(res.status, 415);
});

test("Reject access by another user", async () => {
    const otherEmail = `other-${Date.now()}@example.com`;

    const registration = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Another User",
            email: otherEmail,
            password
        });

    assert.equal(registration.status, 201);

    const login = await request(app)
        .post("/api/auth/login")
        .send({
            email: otherEmail,
            password
        });

    assert.equal(login.status, 200);

    const otherToken = login.body.data.token;

    const res = await request(app)
        .get(`/api/endpoints/${endpointId}/requests`)
        .set("Authorization", `Bearer ${otherToken}`);

    assert.equal(res.status, 404);
});

// Dashboard analytics tests

test("Retrieve dashboard statistics", async () => {
    const res = await request(app)
        .get("/api/dashboard/stats")
        .set("Authorization", `Bearer ${token}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.data.totalEndpoints, 1);
    assert.equal(res.body.data.totalRequests, 2);
    assert.equal(res.body.data.requestsToday, 2);
    assert.equal(res.body.data.activity.length, 7);

    assert.deepEqual(
        res.body.data.methodDistribution,
        [{ method: "POST", count: 2 }]
    );
});

test("Reject unauthorized dashboard access", async () => {
    const res = await request(app)
        .get("/api/dashboard/stats");

    assert.equal(res.status, 401);
});

// Deletion tests must run after dashboard tests

test("Delete webhook endpoint and its history", async () => {
    const res = await request(app)
        .delete(`/api/endpoints/${endpointId}`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(res.status, 200);

    const historyCount = await mongoose
        .model("WebhookRequest")
        .countDocuments({ endpoint: endpointId });

    assert.equal(historyCount, 0);
});

test("Reject requests to a deleted webhook", async () => {
    const res = await request(app)
        .post(`/hooks/${webhookToken}`)
        .send({ event: "test" });

    assert.equal(res.status, 404);
});