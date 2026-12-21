const notFound = (req, res) => {

    res.status(404).json({
        message: "API route not found"
    });

};

const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    const status = err.status || err.statusCode || 500;

    res.status(status).json({
        message: status >= 500
            ? "Internal server error"
            : err.message
    });

};

module.exports = {
    notFound,
    errorHandler
};