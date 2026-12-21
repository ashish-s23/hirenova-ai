const express = require("express");

const {
    postJob,
    getAllJobs,
    getJobById,
    getMyJobs,
    updateJob,
    deleteJob
} = require("../controllers/jobController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/post",
    authMiddleware,
    roleMiddleware("recruiter"),
    postJob
);

router.get("/", getAllJobs);

router.get(
    "/my-jobs",
    authMiddleware,
    roleMiddleware("recruiter"),
    getMyJobs
);

router.get("/:id", getJobById);

router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("recruiter"),
    updateJob
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("recruiter"),
    deleteJob
);

module.exports = router;