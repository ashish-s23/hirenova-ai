const Company = require("../models/Company");
const mongoose = require("mongoose");
const Job = require("../models/Job");

const registerCompany = async (req, res) => {
    try {
        const {
            name,
            description,
            website,
            location,
            industry,
            logo
        } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Company name is required"
            });
        }

        const existingCompany = await Company.findOne({
            name: name.trim(),
            userId: req.user._id
        });

        if (existingCompany) {
            return res.status(409).json({
                message: "Company already registered"
            });
        }

        const company = await Company.create({
            name,
            description,
            website,
            location,
            industry,
            logo,
            userId: req.user._id
        });

        res.status(201).json({
            message: "Company registered successfully",
            company
        });

    } catch (error) {
        res.status(500).json({
            message: "Company registration failed"
        });
    }
};

const getAllCompanies = async (req, res) => {
    try {
        const companies = await Company.find()
            .populate("userId", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Companies fetched successfully",
            total: companies.length,
            companies
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch companies"
        });
    }
};

const getMyCompanies = async (req, res) => {
    try {
        const companies = await Company.find({
            userId: req.user._id
        });

        res.status(200).json({
            message: "Companies fetched successfully",
            companies
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch companies"
        });
    }
};

const getCompanyById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid company ID"
            });
        }

        const company = await Company.findById(id)
            .populate("userId", "name");

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }

        res.status(200).json({
            message: "Company fetched successfully",
            company
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch company"
        });
    }
};

const updateCompany = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid company ID"
            });
        }

        const {
            name,
            description,
            website,
            location,
            industry,
            logo
        } = req.body;

        const company = await Company.findOneAndUpdate(
            {
                _id: id,
                userId: req.user._id
            },
            {
                name,
                description,
                website,
                location,
                industry,
                logo
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!company) {
            return res.status(404).json({
                message: "Company not found or access denied"
            });
        }

        res.status(200).json({
            message: "Company updated successfully",
            company
        });

    } catch (error) {
        res.status(500).json({
            message: "Company update failed"
        });
    }
};


const deleteCompany = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid company ID"
            });
        }
        const existingJob = await Job.exists({
          company: id,
          createdBy: req.user._id
        });

        if (existingJob) {
           return res.status(409).json({
                message: "Delete associated jobs before deleting company"
            });
        }

        const company = await Company.findOneAndDelete({
            _id: id,
            userId: req.user._id
        });

        if (!company) {
            return res.status(404).json({
                message: "Company not found or access denied"
            });
        }

        res.status(200).json({
            message: "Company deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Company deletion failed"
        });
    }
};

module.exports = {
    registerCompany,
    getAllCompanies,
    getMyCompanies,
    getCompanyById,
    updateCompany,
    deleteCompany
};