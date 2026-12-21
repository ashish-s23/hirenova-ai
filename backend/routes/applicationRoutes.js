const express = require("express");

const {
    applyJob,
    getAppliedJobs,
    getApplicants,
    updateStatus
} = require("../controllers/applicationController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/apply/:id",
    authMiddleware,
    roleMiddleware("candidate"),
    applyJob
);

router.get(
    "/my-applications",
    authMiddleware,
    roleMiddleware("candidate"),
    getAppliedJobs
);

router.get(
    "/applicants/:id",
    authMiddleware,
    roleMiddleware("recruiter"),
    getApplicants
);

router.put(
    "/status/:id",
    authMiddleware,
    roleMiddleware("recruiter"),
    updateStatus
);

module.exports = router;