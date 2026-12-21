const Job = require("../models/Job");
const Company = require("../models/Company");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const { getPagination } = require("../utils/pagination");

const postJob = async (req, res) => {
    try {
        const {
            title,
            description,
            requirements,
            salary,
            location,
            jobType,
            experience,
            position,
            companyId
        } = req.body;

        if (!title || !description || !location ||
            !jobType || !position || !companyId ||
            salary == null) {
            return res.status(400).json({
                message: "All required fields must be filled"
            });
        }

        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({
                message: "Invalid company ID"
            });
        }

        const company = await Company.findOne({
            _id: companyId,
            userId: req.user._id
        });

        if (!company) {
            return res.status(404).json({
                message: "Company not found or access denied"
            });
        }

        const job = await Job.create({
            title,
            description,
            requirements,
            salary,
            location,
            jobType,
            experience,
            position,
            company: companyId,
            createdBy: req.user._id
        });

        res.status(201).json({
            message: "Job posted successfully",
            job
        });

    } catch (error) {
        res.status(error.name === "ValidationError" ? 400 : 500)
           .json({
               message: "Failed to post job"
           });
    }
};

const getAllJobs = async (req, res) => {
    try {
        const { keyword, location, jobType } = req.query;

        let query = {
            status: "open"
        };

        const escapeRegex = (value) =>
            value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        if (typeof keyword === "string" && keyword.trim()) {
            const search = escapeRegex(keyword.trim());

            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { requirements: { $regex: search, $options: "i" } }
            ];
        }

        if (typeof location === "string" && location.trim()) {
            query.location = {
                $regex: escapeRegex(location.trim()),
                $options: "i"
            };
        }

        if (typeof jobType === "string" && jobType) {
            query.jobType = jobType;
        }

        const { page, limit, skip } = getPagination(req.query);
        const [jobs, total] = await Promise.all([
            Job.find(query)
                .populate("company", "name logo location")
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit),
            Job.countDocuments(query)
        ]);

        res.status(200).json({
            message: "Jobs fetched successfully",
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            jobs
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch jobs"
        });
    }
};

const getJobById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const job = await Job.findById(id)
            .populate("company", "name description website logo location");

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.status(200).json({
            message: "Job fetched successfully",
            job
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch job"
        });
    }
};

const getMyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({
            createdBy: req.user._id
        })
        .populate("company", "name logo location")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Jobs fetched successfully",
            total: jobs.length,
            jobs
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch jobs"
        });
    }
};

const updateJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const {
            title,
            description,
            requirements,
            salary,
            location,
            jobType,
            experience,
            position,
            status
        } = req.body;

        const job = await Job.findOneAndUpdate(
            {
                _id: id,
                createdBy: req.user._id
            },
            {
                title,
                description,
                requirements,
                salary,
                location,
                jobType,
                experience,
                position,
                status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!job) {
            return res.status(404).json({
                message: "Job not found or access denied"
            });
        }

        res.status(200).json({
            message: "Job updated successfully",
            job
        });

    } catch (error) {
        res.status(error.name === "ValidationError" ? 400 : 500)
           .json({
               message: "Failed to update job"
           });
    }
};

const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const ownedJob = await Job.findOne({
    _id: id,
    createdBy: req.user._id
});

if (!ownedJob) {
    return res.status(404).json({
        message: "Job not found or access denied"
    });
}

const existingApplication = await Application.exists({
    job: id
});

if (existingApplication) {
    return res.status(409).json({
        message: "Cannot delete a job with applications"
    });
}

        const job = await Job.findOneAndDelete({
            _id: id,
            createdBy: req.user._id
        });

        if (!job) {
            return res.status(404).json({
                message: "Job not found or access denied"
            });
        }

        res.status(200).json({
            message: "Job deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete job"
        });
    }
};


module.exports = {
    postJob,
    getAllJobs,
    getJobById,
    getMyJobs,
    updateJob,
    deleteJob
};
