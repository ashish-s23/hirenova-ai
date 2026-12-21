const Profile = require("../models/Profile");
const Application = require("../models/Application");
const Job = require("../models/Job");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const resumeDirectory = path.join(
    __dirname,
    "../uploads/resumes"
);

const updateProfile = async (req, res) => {
    try {

        const {
            phone,
            bio,
            skills,
            education,
            experience,
            location,
            github,
            linkedin,
            portfolio
        } = req.body;

        const profile = await Profile.findOneAndUpdate(
            {
                userId: req.user._id
            },
            {
                phone,
                bio,
                skills,
                education,
                experience,
                location,
                github,
                linkedin,
                portfolio
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Profile updated successfully",
            profile
        });

    } catch (error) {

        res.status(error.name === "ValidationError" ? 400 : 500)
           .json({
               message: "Failed to update profile"
           });
    }
};

const getMyProfile = async (req, res) => {
    try {

        const profile = await Profile.findOne({
            userId: req.user._id
        })
        .populate("userId", "name email role");

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            profile
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch profile"
        });
    }
};

const uploadResume = async (req, res) => {

    let saved = false;

    try {

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a resume"
            });
        }

        const buffer = await fs.promises.readFile(
            req.file.path
        );

        // Basic PDF signature validation
        if (buffer.subarray(0, 5).toString() !== "%PDF-") {

            return res.status(400).json({
                message: "Invalid PDF file"
            });
        }

        const oldProfile = await Profile.findOne({
            userId: req.user._id
        });

        const profile = await Profile.findOneAndUpdate(
            {
                userId: req.user._id
            },
            {
                resume: {
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    uploadedAt: new Date()
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        saved = true;

        // Remove previous resume
        if (oldProfile?.resume?.filename) {

            const oldPath = path.join(
                resumeDirectory,
                oldProfile.resume.filename
            );

            await fs.promises.unlink(oldPath)
                .catch(() => {});
        }

        res.status(200).json({
            message: "Resume uploaded successfully",
            resume: profile.resume
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to upload resume"
        });

    } finally {

        // Remove invalid or unsuccessfully saved files
        if (req.file && !saved) {

            await fs.promises.unlink(req.file.path)
                .catch(() => {});
        }
    }
};

const downloadResume = async (req, res) => {
    try {

        const profile = await Profile.findOne({
            userId: req.user._id
        });

        if (!profile?.resume?.filename) {

            return res.status(404).json({
                message: "Resume not found"
            });
        }

        const filePath = path.join(
            resumeDirectory,
            profile.resume.filename
        );

        if (!fs.existsSync(filePath)) {

            return res.status(404).json({
                message: "Resume file not found"
            });
        }

        res.download(
            filePath,
            profile.resume.originalName
        );

    } catch (error) {

        res.status(500).json({
            message: "Failed to download resume"
        });
    }
};

const getApplicantProfile = async (req, res) => {
    try {

        const { id } = req.params;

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

        const profile = await Profile.findOne({
            userId: application.applicant
        })
        .populate("userId", "name email");

        if (!profile) {

            return res.status(404).json({
                message: "Candidate profile not found"
            });
        }

        res.status(200).json({
            message: "Applicant profile fetched successfully",
            profile
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch applicant profile"
        });
    }
};


const downloadApplicantResume = async (req, res) => {
    try {

        const { id } = req.params;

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

        const profile = await Profile.findOne({
            userId: application.applicant
        });

        if (!profile?.resume?.filename) {

            return res.status(404).json({
                message: "Resume not found"
            });
        }

        const filePath = path.join(
            resumeDirectory,
            profile.resume.filename
        );

        if (!fs.existsSync(filePath)) {

            return res.status(404).json({
                message: "Resume file not found"
            });
        }

        res.download(
            filePath,
            profile.resume.originalName
        );

    } catch (error) {

        res.status(500).json({
            message: "Failed to download resume"
        });
    }
};


const deleteResume = async (req, res) => {
    try {

        const profile = await Profile.findOneAndUpdate(
            {
                userId: req.user._id,
                "resume.filename": { $exists: true }
            },
            {
                $unset: { resume: 1 }
            },
            {
                new: false
            }
        );

        if (!profile?.resume?.filename) {

            return res.status(404).json({
                message: "Resume not found"
            });
        }

        const filePath = path.join(
            resumeDirectory,
            profile.resume.filename
        );

        await fs.promises.unlink(filePath)
            .catch(error => {
                console.error("File cleanup failed:", error.message);
            });

        res.status(200).json({
            message: "Resume deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to delete resume"
        });
    }
};


module.exports = {
    updateProfile,
    getMyProfile,
    uploadResume,
    downloadResume,
    getApplicantProfile,
    downloadApplicantResume,
    deleteResume
};

