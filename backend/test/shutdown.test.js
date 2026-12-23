const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const path = require("node:path");

// Run the actual startup module in a child so signal handlers never affect the test runner.
for (const signal of ["SIGINT", "SIGTERM"]) {
    test(`${signal} closes HTTP before disconnecting MongoDB`, { timeout: 10000 }, async t => {
        const child = spawn(process.execPath, ["-e", `
            const mongoose = require("mongoose");
            const http = require("node:http");
            require("dotenv").config = () => ({});
            mongoose.connect = async () => {};
            mongoose.disconnect = async () => console.log("disconnected");
            const listen = http.Server.prototype.listen;
            http.Server.prototype.listen = function () {
                this.once("listening", () => setImmediate(() => process.emit("${signal}")));
                this.on("close", () => console.log("closed"));
                return listen.call(this, 0, "127.0.0.1");
            };
            require("./src/server");
        `], {
            cwd: path.join(__dirname, ".."),
            env: {
                CLIENT_URL: "http://localhost:5173",
                MONGO_URI: "mongodb://localhost/unit_test",
                NODE_ENV: "test"
            },
            stdio: ["ignore", "pipe", "inherit"]
        });
        t.after(() => { if (child.exitCode === null) child.kill("SIGKILL"); });
        let output = "";
        child.stdout.on("data", chunk => { output += chunk; });
        const [code] = await once(child, "close");
        assert.equal(code, 0);
        assert.match(output, /closed\r?\ndisconnected/);
    });
}
