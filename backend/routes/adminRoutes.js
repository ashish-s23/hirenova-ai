const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");

const roleMiddleware = require("../middleware/roleMiddleware");

const {
    getDashboardStats,
    getAllUsers,
    updateUserStatus,
    getAllCompanies,
    getAllJobs,
    updateJobStatus,
    getAllApplications,
    getRecruitmentAnalytics,
    getAIAnalytics
} = require("../controllers/adminController");

const router = express.Router();

router.use(
    authMiddleware,
    roleMiddleware("admin")
);

router.get("/dashboard", getDashboardStats);

router.get("/users", getAllUsers);

router.put("/users/:id/status", updateUserStatus);

router.get("/companies", getAllCompanies);

router.get("/jobs", getAllJobs);

router.put("/jobs/:id/status", updateJobStatus);

router.get("/applications", getAllApplications);

router.get("/analytics", getRecruitmentAnalytics);

router.get("/ai-analytics", getAIAnalytics);

module.exports = router;