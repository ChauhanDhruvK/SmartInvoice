const mongoose = require("mongoose");

const connectDB = async () => {

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing");
    }

    await mongoose.connect(process.env.MONGO_URI, {
        dbName: "smartinvoice"
    });

    console.log("MongoDB Atlas connected successfully");
    console.log("Database:", mongoose.connection.name);
};

module.exports = connectDB;