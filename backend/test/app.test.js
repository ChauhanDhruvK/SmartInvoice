const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const createApp = require("../src/app");

const clientUrl = "http://localhost:5173";
const app = createApp({ clientUrl }, { readyState: 1, name: "unit_test" });

test("GET / welcomes clients", async () => {
    await request(app).get("/").expect(200, {
        success: true, message: "Welcome to SmartInvoice API"
    });
});

test("GET /api/health responds with the configured CORS origin", async () => {
    await request(app).get("/api/health").set("Origin", clientUrl)
        .expect("Access-Control-Allow-Origin", clientUrl)
        .expect(200, { success: true, message: "SmartInvoice backend is running" });
});

test("database health follows connection state changes", async () => {
    const connection = { readyState: 1, name: "unit_test" };
    const api = request(createApp({ clientUrl }, connection));
    await api.get("/api/health/database").expect(200, {
        success: true, database: "Connected", databaseName: "unit_test"
    });
    connection.readyState = 0;
    await api.get("/api/health/database").expect(503, {
        success: false, message: "Database unavailable", database: "Disconnected"
    });
});

test("unknown routes use the JSON 404 handler", async () => {
    await request(app).post("/missing").expect(404, {
        success: false, message: "Route not found"
    });
});

test("malformed JSON produces a safe 400", async () => {
    await request(app).post("/").type("json").send("{broken").expect(400, {
        success: false, message: "Invalid request body"
    });
});

test("unexpected route failures never expose internal details", async () => {
    const failing = createApp({ clientUrl }, {
        get readyState() { throw new Error("private details"); }
    });
    const result = await request(failing).get("/api/health/database").expect(500);
    assert.deepEqual(result.body, { success: false, message: "Internal server error" });
});
