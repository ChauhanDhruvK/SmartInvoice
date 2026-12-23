const { MongoClient } = require("mongoose").mongo;

function readConfig(env) {
    const {
        PORT = "5000",
        NODE_ENV = "development",
        CLIENT_URL,
        MONGO_URI
    } = env;

    if (!/^\d+$/.test(PORT) || Number(PORT) < 1 || Number(PORT) > 65535) {
        throw new Error("PORT must be an integer from 1 to 65535");
    }
    if (!["development", "test", "production"].includes(NODE_ENV)) {
        throw new Error("NODE_ENV must be development, test or production");
    }

    const client = URL.parse(CLIENT_URL);
    if (!client || !["http:", "https:"].includes(client.protocol) ||
        client.username || client.password || client.pathname !== "/" ||
        client.search || client.hash) {
        throw new Error("CLIENT_URL must be an HTTP(S) origin");
    }

    // The driver parses the URI locally. No DNS lookup or connection is started.
    try {
        const parser = new MongoClient(MONGO_URI);
        if (parser.db().databaseName.includes("/")) throw new Error();
    } catch {
        throw new Error("MONGO_URI must be a valid MongoDB connection string");
    }

    // Older setups relied on a forced database name even with an empty URI path.
    const hasDatabase = /^mongodb(?:\+srv)?:\/\/[^/?]+\/[^/?]+/.test(MONGO_URI);
    return {
        port: Number(PORT),
        nodeEnv: NODE_ENV,
        clientUrl: client.origin,
        mongoUri: MONGO_URI,
        mongoOptions: hasDatabase ? {} : { dbName: "smartinvoice" }
    };
}

module.exports = readConfig;
