const express = require("express");

const {
    analyzeResume,
    recommendJobs,
    getAnalysisHistory,
    deleteAnalysisHistory
} = require("../controllers/aiController");

const authMiddleware = require("../middleware/authMiddleware");

const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(
    authMiddleware,
    roleMiddleware("candidate")
);

router.post("/analyze/:id", analyzeResume);

router.get("/recommendations", recommendJobs);

router.get("/history", getAnalysisHistory);

router.delete("/history", deleteAnalysisHistory);

module.exports = router;