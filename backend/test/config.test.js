const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const readConfig = require("../src/config/env");
const { connectDB, disconnectDB } = require("../src/config/db");

const env = {
    CLIENT_URL: "http://localhost:5173/",
    MONGO_URI: "mongodb+srv://cluster.example.org/invoices_test?retryWrites=true"
};

test("development defaults and normalized CORS origin", () => {
    const config = readConfig(env);
    assert.equal(config.port, 5000);
    assert.equal(config.nodeEnv, "development");
    assert.equal(config.clientUrl, "http://localhost:5173");
});

for (const [key, invalid] of Object.entries({
    PORT: ["", "0", "65536", "80abc", "3.5"],
    NODE_ENV: ["", "staging"],
    CLIENT_URL: [undefined, "", "file:///tmp", "https://example.org/path", "bad"],
    MONGO_URI: [undefined, "", "https://example.org", "mongodb://", "mongodb://host/a/b"]
})) {
    test(`reject invalid ${key} without echoing input`, () => {
        for (const value of invalid) {
            assert.throws(() => readConfig({ ...env, [key]: value }), error =>
                error.message.startsWith(key) && (!value || !error.message.includes(value)));
        }
    });
}

test("pass Atlas URI through unchanged and disconnect on request", async t => {
    const connect = t.mock.method(mongoose, "connect", async () => {});
    const disconnect = t.mock.method(mongoose, "disconnect", async () => {});
    await connectDB(readConfig(env));
    assert.deepEqual(connect.mock.calls[0].arguments, [env.MONGO_URI, {}]);
    await disconnectDB();
    assert.equal(disconnect.mock.callCount(), 1);
});

test("legacy URIs without a database retain smartinvoice", () => {
    for (const uri of ["mongodb://localhost:27017", "mongodb+srv://cluster.example.org/?retryWrites=true"]) {
        assert.equal(readConfig({ ...env, MONGO_URI: uri }).mongoOptions.dbName, "smartinvoice");
    }
});

test("sanitize driver errors", async t => {
    t.mock.method(mongoose, "connect", async () => { throw new Error("private details"); });
    await assert.rejects(connectDB(readConfig(env)), error =>
        error.message.startsWith("MongoDB connection failed") && !error.message.includes("private"));
});
