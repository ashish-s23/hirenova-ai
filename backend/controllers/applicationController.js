const Application = require("../models/Application");
const Job = require("../models/Job");
const mongoose = require("mongoose");

const applyJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        if (job.isDemo) {
            return res.status(400).json({ message: "This is a demonstration listing and does not accept applications." });
        }

        if (job.status !== "open") {
            return res.status(400).json({
                message: "Job applications are closed"
            });
        }

        const existingApplication = await Application.findOne({
            job: id,
            applicant: req.user._id
        });

        if (existingApplication) {
            return res.status(409).json({
                message: "You have already applied for this job"
            });
        }

        const application = await Application.create({
            job: id,
            applicant: req.user._id
        });

        res.status(201).json({
            message: "Job applied successfully",
            application
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already applied for this job"
            });
        }

        res.status(500).json({
            message: "Failed to apply for job"
        });
    }
};

const getAppliedJobs = async (req, res) => {
    try {
        const applications = await Application.find({
            applicant: req.user._id
        })
        .populate({
            path: "job",
            populate: {
                path: "company",
                select: "name logo location"
            }
        })
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Applied jobs fetched successfully",
            total: applications.length,
            applications
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch applied jobs"
        });
    }
};

const getApplicants = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const job = await Job.findOne({
            _id: id,
            createdBy: req.user._id
        });

        if (!job) {
            return res.status(404).json({
                message: "Job not found or access denied"
            });
        }

        const applications = await Application.find({
            job: id
        })
        .populate("applicant", "name email role")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Applicants fetched successfully",
            job,
            total: applications.length,
            applications
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch applicants"
        });
    }
};


const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatus = [
            "pending",
            "shortlisted",
            "accepted",
            "rejected"
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                message: "Invalid application status"
            });
        }

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        const application = await Application.findById(id);

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const job = await Job.findOne({
            _id: application.job,
            createdBy: req.user._id
        });

        if (!job) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        application.status = status;

        await application.save();

        res.status(200).json({
            message: "Application status updated successfully",
            application
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update status"
        });
    }
};


module.exports = {
    applyJob,
    getAppliedJobs,
    getApplicants,
    updateStatus
};