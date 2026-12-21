const multer = require("multer");
const path = require("node:path");
const { MAX_RESUME_BYTES } = require("../services/resumeStorage");

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf" && path.extname(file.originalname).toLowerCase() === ".pdf") {
            return cb(null, true);
        }
        const error = new Error("Only PDF files are allowed");
        error.status = 400;
        return cb(error);
    },
    limits: { fileSize: MAX_RESUME_BYTES, files: 1, fields: 4, parts: 6 }
});
module.exports = upload;
