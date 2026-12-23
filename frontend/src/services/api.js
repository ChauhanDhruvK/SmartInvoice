import axios from "axios";

function getBaseURL(value) {
    try {
        if (!/^https?:\/\//i.test(value)) return null;
        const url = new URL(value);
        if (["http:", "https:"].includes(url.protocol) &&
            !url.username && !url.password && !url.search && !url.hash) {
            return url.href;
        }
    } catch {
        // Missing or malformed configuration is shown on the status card.
    }
    return null;
}

const baseURL = getBaseURL(import.meta.env.VITE_API_URL);
const api = baseURL && axios.create({ baseURL, timeout: 10000 });

export async function checkHealth(path, signal) {
    if (!api) return { status: "Check VITE_API_URL" };

    try {
        const { data } = await api.get(path, { signal });
        if (data?.success !== true) return { status: "Invalid response" };
        if (path === "/health/database" &&
            (data.database !== "Connected" || typeof data.databaseName !== "string")) {
            return { status: "Invalid response" };
        }
        return { status: "Connected", name: data.databaseName };
    } catch (error) {
        if (axios.isCancel(error)) return null;
        if (error.response?.status === 503 && error.response.data?.database === "Disconnected") {
            return { status: "Disconnected" };
        }
        if (["ECONNABORTED", "ETIMEDOUT"].includes(error.code)) {
            return { status: "Timed out" };
        }
        return { status: error.response ? "Request failed" : "Unreachable" };
    }
}

export default api;
