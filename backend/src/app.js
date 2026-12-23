const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { notFound, handleError } = require("./middleware/errors");

function createApp({ clientUrl }, connection = mongoose.connection) {
    const app = express();
    app.use(cors({ origin: clientUrl, credentials: true }));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.get("/", (req, res) => {
        res.json({ success: true, message: "Welcome to SmartInvoice API" });
    });

    app.get("/api/health", (req, res) => {
        res.json({ success: true, message: "SmartInvoice backend is running" });
    });

    app.get("/api/health/database", (req, res) => {
        if (connection.readyState !== 1) {
            return res.status(503).json({
                success: false,
                message: "Database unavailable",
                database: "Disconnected"
            });
        }
        res.json({
            success: true,
            database: "Connected",
            databaseName: connection.name
        });
    });

    app.use(notFound);
    app.use(handleError);
    return app;
}

module.exports = createApp;
