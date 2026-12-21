const express = require("express");

const {
    registerCompany,
    getAllCompanies,
    getMyCompanies,
    getCompanyById,
    updateCompany,
    deleteCompany
} = require("../controllers/companyController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/register",
    authMiddleware,
    roleMiddleware("recruiter"),
    registerCompany
);

router.get("/", getAllCompanies);

router.get(
    "/my-companies",
    authMiddleware,
    roleMiddleware("recruiter"),
    getMyCompanies
);

router.get("/:id", getCompanyById);

router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("recruiter"),
    updateCompany
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("recruiter"),
    deleteCompany
);

module.exports = router;