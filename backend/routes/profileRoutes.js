const express = require("express");

const {
    autofillResume,
    updateProfile,
    getMyProfile,
    uploadResume,
    downloadResume,
    getApplicantProfile,
    downloadApplicantResume,
    deleteResume
} = require("../controllers/profileController");

const authMiddleware = require("../middleware/authMiddleware");

const roleMiddleware = require("../middleware/roleMiddleware");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/resume/autofill", authMiddleware, roleMiddleware("candidate"), autofillResume);

router.put(
    "/update",
    authMiddleware,
    roleMiddleware("candidate"),
    updateProfile
);

router.get(
    "/me",
    authMiddleware,
    roleMiddleware("candidate"),
    getMyProfile
);

router.post(
    "/resume/upload",
    authMiddleware,
    roleMiddleware("candidate"),
    upload.single("resume"),
    uploadResume
);

router.get(
    "/resume/download",
    authMiddleware,
    roleMiddleware("candidate"),
    downloadResume
);

router.delete(
    "/resume",
    authMiddleware,
    roleMiddleware("candidate"),
    deleteResume
);

router.get(
    "/applicant/:id",
    authMiddleware,
    roleMiddleware("recruiter"),
    getApplicantProfile
);

router.get(
    "/applicant/:id/resume",
    authMiddleware,
    roleMiddleware("recruiter"),
    downloadApplicantResume
);

module.exports = router;