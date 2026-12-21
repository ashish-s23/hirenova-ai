const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const uploadPath = path.join(
    __dirname,
    "../uploads/resumes"
);

fs.mkdirSync(uploadPath, { recursive: true });

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        const filename = crypto.randomUUID() + ".pdf";

        cb(null, filename);
    }
});

const fileFilter = (req, file, cb) => {

    const extension = path.extname(
        file.originalname
    ).toLowerCase();

    if (file.mimetype === "application/pdf" &&
        extension === ".pdf") {

        cb(null, true);

    } else {

        cb(new Error("Only PDF files are allowed"));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;