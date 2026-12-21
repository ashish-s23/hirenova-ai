const fs = require("node:fs").promises;
const path = require("node:path");

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const legacyDirectory = path.join(__dirname, "../uploads/resumes");

// Mongoose query updates may validate a BSON Binary rather than a Node Buffer.
function isResumeDataSizeAllowed(value) {
    if (value == null) return true;
    let size;
    if (Buffer.isBuffer(value)) size = value.length;
    else if (value._bsontype === "Binary" && typeof value.length === "function") {
        size = value.length();
    } else {
        return false;
    }
    return Number.isSafeInteger(size) && size > 0 && size <= MAX_RESUME_BYTES;
}

function isValidPdf(buffer) {
    return Buffer.isBuffer(buffer) && buffer.length > 5 &&
        buffer.length <= MAX_RESUME_BYTES &&
        buffer.subarray(0, 5).toString("ascii") === "%PDF-";
}

function cleanOriginalName(name) {
    const base = String(name || "").replace(/\\/g, "/").split("/").pop()
        .replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 180);
    return base && base.toLowerCase().endsWith(".pdf") ? base : "resume.pdf";
}

function legacyPath(resume) {
    const filename = resume?.filename;
    if (resume?.storage === "mongodb" || typeof filename !== "string" ||
        filename !== path.basename(filename) || !/^[a-zA-Z0-9._-]+\.pdf$/i.test(filename)) return null;
    return path.join(legacyDirectory, filename);
}

function missingResumeError() {
    const error = new Error("The saved resume file is no longer available. Please upload the PDF again.");
    error.status = 404;
    return error;
}

// Call only with an already authorized profile. MongoDB bytes are explicitly selected
// by the download/analysis route, never by the normal profile endpoint.
async function readResumeBuffer(profile) {
    if (!profile?.resume?.filename) {
        const error = new Error("Please upload your resume first");
        error.status = 404;
        throw error;
    }
    if (isValidPdf(profile.resumeData)) return Buffer.from(profile.resumeData);
    const file = legacyPath(profile.resume);
    if (!file) throw missingResumeError();
    try {
        const stats = await fs.stat(file);
        if (stats.size > MAX_RESUME_BYTES) throw missingResumeError();
        const bytes = await fs.readFile(file);
        if (!isValidPdf(bytes)) throw missingResumeError();
        return bytes;
    } catch (error) {
        if (error.code === "ENOENT") throw missingResumeError();
        throw error;
    }
}

async function legacyResumeExists(resume) {
    const file = legacyPath(resume);
    if (!file) return false;
    try { return (await fs.stat(file)).isFile(); }
    catch (error) { if (error.code === "ENOENT") return false; throw error; }
}

async function removeLegacyResume(resume) {
    const file = legacyPath(resume);
    if (!file) return;
    try { await fs.unlink(file); }
    catch (error) { if (error.code !== "ENOENT") console.warn("Legacy resume cleanup failed"); }
}

module.exports = { MAX_RESUME_BYTES, isResumeDataSizeAllowed, isValidPdf, cleanOriginalName, readResumeBuffer, legacyResumeExists, removeLegacyResume };
