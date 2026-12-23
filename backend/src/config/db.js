const mongoose = require("mongoose");

async function connectDB({ mongoUri, mongoOptions }) {
    try {
        await mongoose.connect(mongoUri, mongoOptions);
    } catch (error) {
        if (error.code === 18 || error.code === 8000) {
            throw new Error("MongoDB authentication failed. Check database credentials.");
        }
        throw new Error("MongoDB connection failed. Check the URI, network and Atlas IP access list.");
    }
}

async function disconnectDB() {
    await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
