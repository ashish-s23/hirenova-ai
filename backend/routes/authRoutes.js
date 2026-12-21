const express = require("express");

const { register, login } = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");


const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.get("/profile", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Profile fetched successfully",
        user: req.user
    });
});

router.get(
    "/recruiter",
    authMiddleware,
    roleMiddleware("recruiter"),
    (req, res) => {
        res.json({
            message: "Welcome Recruiter"
        });
    }
);

module.exports = router;