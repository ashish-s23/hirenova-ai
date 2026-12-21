const notFound = (req, res) => {

    res.status(404).json({
        message: "API route not found"
    });
};

const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    let status = err.status || err.statusCode || 500;

    let message = err.message || "Internal server error";

    if (err.name === "ValidationError") {
        status = 400;
        message = "Invalid input data";
    }

    if (err.name === "CastError") {
        status = 400;
        message = "Invalid ID";
    }

    if (err.code === 11000) {
        status = 409;
        message = "Record already exists";
    }

    if (err.code === "LIMIT_FILE_SIZE") {
        status = 413;
        message = "Resume file is too large";
    }

    if (status >= 500) {
        console.error(err.name, err.code || status);
        message = "Internal server error";
    }

    res.status(status).json({ message });
};

module.exports = {
    notFound,
    errorHandler
};