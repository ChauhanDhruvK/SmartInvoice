require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect database
        await connectDB();

        // Start Express server
        app.listen(PORT, "127.0.0.1", () => {
            console.log(
                `Server running at http://127.0.0.1:${PORT}`
            );

            console.log(
                `Environment: ${process.env.NODE_ENV}`
            );
        });

    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();