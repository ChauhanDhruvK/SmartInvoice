function notFound(req, res) {
    res.status(404).json({ success: false, message: "Route not found" });
}

function handleError(error, req, res, next) {
    if (res.headersSent) return next(error);

    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status : 500;
    const message = {
        400: "Invalid request body",
        413: "Request too large",
        415: "Unsupported media type",
        500: "Internal server error"
    }[status] || "Request failed";

    res.status(status).json({ success: false, message });
}

module.exports = { notFound, handleError };
