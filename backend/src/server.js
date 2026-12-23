require("dotenv").config({ quiet: true });

const { once } = require("node:events");
const { createServer } = require("node:http");
const readConfig = require("./config/env");
const { connectDB, disconnectDB } = require("./config/db");
const createApp = require("./app");

let server;
let stopping = false;
let startup;

async function shutdown() {
    if (stopping) return;
    stopping = true;
    // A signal can arrive while the database or HTTP listener is starting.
    await startup;
    if (server?.listening) {
        await new Promise(resolve => server.close(resolve));
    }
    try {
        await disconnectDB();
    } catch {
        console.error("MongoDB shutdown failed.");
        process.exitCode = 1;
    }
}

async function startServer() {
    const config = readConfig(process.env);
    await connectDB(config);
    if (stopping) return;

    server = createServer(createApp(config));
    server.listen(config.port, "127.0.0.1");
    try {
        await once(server, "listening");
    } catch {
        throw new Error("HTTP startup failed. Check PORT availability.");
    }
    console.log(`SmartInvoice running on 127.0.0.1:${config.port} (${config.nodeEnv})`);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
startup = startServer().catch(error => {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
    void shutdown();
});
