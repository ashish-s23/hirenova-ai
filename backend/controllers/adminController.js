const User = require("../models/User");
const Company = require("../models/Company");
const Job = require("../models/Job");
const Application = require("../models/Application");
const ResumeAnalysis = require("../models/ResumeAnalysis");
const mongoose = require("mongoose");

const getDashboardStats = async (req, res) => {

    try {

        const [
            totalUsers,
            totalCandidates,
            totalRecruiters,
            totalCompanies,
            totalJobs,
            activeJobs,
            totalApplications,
            totalAnalyses,
            blockedUsers
        ] = await Promise.all([

            User.countDocuments(),
            User.countDocuments({ role: "candidate" }),
            User.countDocuments({ role: "recruiter" }),
            Company.countDocuments(),
            Job.countDocuments(),
            Job.countDocuments({ status: "open" }),
            Application.countDocuments(),
            ResumeAnalysis.countDocuments(),
            User.countDocuments({ isBlocked: true })

        ]);

        res.status(200).json({

            message: "Dashboard statistics fetched",

            stats: {
                totalUsers,
                totalCandidates,
                totalRecruiters,
                totalCompanies,
                totalJobs,
                activeJobs,
                totalApplications,
                totalAnalyses,
                blockedUsers
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch dashboard statistics"
        });
    }
};

const getAllUsers = async (req, res) => {

    try {

        const { keyword, role } = req.query;

        const query = {};

        if (keyword && typeof keyword === "string") {

            const safeKeyword = keyword
                .slice(0, 100)
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            query.$or = [

                { name: { $regex: safeKeyword, $options: "i" } },

                { email: { $regex: safeKeyword, $options: "i" } }
            ];
        }

        if (["candidate", "recruiter", "admin"].includes(role)) {
            query.role = role;
        }

        const users = await User.find(query)
            .select("name email role isBlocked createdAt")
            .sort({ createdAt: -1 })
            .limit(200);

        res.status(200).json({

            message: "Users fetched successfully",
            users
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch users"
        });
    }
};

const updateUserStatus = async (req, res) => {

    try {

        const { id } = req.params;
        const { isBlocked } = req.body;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        if (typeof isBlocked !== "boolean") {

            return res.status(400).json({
                message: "isBlocked must be a boolean"
            });
        }

        const user = await User.findOneAndUpdate(

            {
                _id: id,
                role: { $ne: "admin" }
            },

            { $set: { isBlocked } },

            { new: true, runValidators: true }

        ).select("name email role isBlocked");

        if (!user) {

            return res.status(404).json({
                message: "User not found or protected admin account"
            });
        }

        res.status(200).json({

            message: isBlocked
                ? "User blocked successfully"
                : "User unblocked successfully",

            user
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to update user status"
        });
    }
};


const getAllCompanies = async (req, res) => {

    try {

        const companies = await Company.find()
            .populate("userId", "name email")
            .sort({ createdAt: -1 })
            .limit(200);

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


const getAllJobs = async (req, res) => {

    try {

        const jobs = await Job.find()

            .populate("company", "name location")

            .populate("createdBy", "name email")

            .sort({ createdAt: -1 })

            .limit(200);

        res.status(200).json({

            message: "Jobs fetched successfully",
            jobs
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch jobs"
        });
    }
};

const updateJobStatus = async (req, res) => {

    try {

        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        if (!["open", "closed"].includes(status)) {

            return res.status(400).json({
                message: "Invalid job status"
            });
        }

        const job = await Job.findByIdAndUpdate(

            id,

            { $set: { status } },

            { new: true, runValidators: true }
        );

        if (!job) {

            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.status(200).json({

            message: "Job status updated successfully",
            job
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to update job status"
        });
    }
};

const getAllApplications = async (req, res) => {

    try {

        const applications = await Application.find()

            .populate("applicant", "name")

            .populate({
                path: "job",
                select: "title location company",
                populate: {
                    path: "company",
                    select: "name"
                }
            })

            .sort({ createdAt: -1 })

            .limit(200);

        res.status(200).json({

            message: "Applications fetched successfully",
            applications
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch applications"
        });
    }
};


const getRecruitmentAnalytics = async (req, res) => {

    try {

        const startDate = new Date();

        startDate.setUTCDate(1);
        startDate.setUTCHours(0, 0, 0, 0);
        startDate.setUTCMonth(startDate.getUTCMonth() - 5);

        const [applicationStatus, monthlyApplications, userRoles]
            = await Promise.all([

            Application.aggregate([
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 }
                    }
                }
            ]),

            Application.aggregate([
                {
                    $match: {
                        createdAt: { $gte: startDate }
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m",
                                date: "$createdAt"
                            }
                        },
                        count: { $sum: 1 }
                    }
                },
                {
                    $sort: { _id: 1 }
                }
            ]),

            User.aggregate([
                {
                    $group: {
                        _id: "$role",
                        count: { $sum: 1 }
                    }
                }
            ])

        ]);

        res.status(200).json({

            message: "Recruitment analytics fetched",

            applicationStatus,
            monthlyApplications,
            userRoles
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch analytics"
        });
    }
};

const getAIAnalytics = async (req, res) => {

    try {

        const [totalAnalyses, aiFeedbackCount, monthlyAnalyses]
            = await Promise.all([

            ResumeAnalysis.countDocuments(),

            ResumeAnalysis.countDocuments({
                aiFeedback: {
                    $exists: true,
                    $nin: ["", null]
                }
            }),

            ResumeAnalysis.aggregate([
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m",
                                date: "$createdAt"
                            }
                        },
                        count: { $sum: 1 }
                    }
                },
                {
                    $sort: { _id: -1 }
                },
                {
                    $limit: 6
                },
                {
                    $sort: { _id: 1 }
                }
            ])

        ]);

        res.status(200).json({

            message: "AI analytics fetched successfully",

            totalAnalyses,
            aiFeedbackCount,
            monthlyAnalyses
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch AI analytics"
        });
    }
};

module.exports = {
    getDashboardStats,
    getAllUsers,
    updateUserStatus,
    getAllCompanies,
    getAllJobs,
    updateJobStatus,
    getAllApplications,
    getRecruitmentAnalytics,
    getAIAnalytics
};

