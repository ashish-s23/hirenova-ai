const notFound = (req, res) => {

    res.status(404).json({
        message: "API route not found"
    });

};

const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    if (err.name === "MulterError") {
        const fileTooLarge = err.code === "LIMIT_FILE_SIZE";
        return res.status(fileTooLarge ? 413 : 400).json({ message: fileTooLarge ? "Maximum resume file size is 5 MB" : "Invalid resume upload" });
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