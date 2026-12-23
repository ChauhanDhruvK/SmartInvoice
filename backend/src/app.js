const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

// Home API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to SmartInvoice API"
    });
});

// Backend health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "SmartInvoice backend is running"
    });
});

// Database health check
app.get("/api/health/database", (req, res) => {

    const connected =
        mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        database: connected
            ? "Connected"
            : "Disconnected",
        databaseName: mongoose.connection.name
    });
});

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

module.exports = app;