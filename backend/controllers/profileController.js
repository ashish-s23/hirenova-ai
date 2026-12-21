const Profile = require("../models/Profile");
const Application = require("../models/Application");
const Job = require("../models/Job");
const mongoose = require("mongoose");
const crypto = require("node:crypto");
const { isValidPdf, cleanOriginalName, readResumeBuffer, legacyResumeExists, removeLegacyResume } = require("../services/resumeStorage");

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
            additionalLinks,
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
                additionalLinks,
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

        let resumeAvailable = false;
        if (profile.resume?.filename) {
            resumeAvailable = Boolean(await Profile.exists({
                userId: req.user._id,
                "resume.filename": profile.resume.filename,
                resumeData: { $exists: true, $ne: null }
            })) || await legacyResumeExists(profile.resume);
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            profile,
            resumeAvailable
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch profile"
        });
    }
};

// Return a private draft only. Profile changes use the existing save action.
const autofillResume = async (req, res) => {
    res.set("Cache-Control", "no-store");
    try {
        const profile = await Profile.findOne({ userId: req.user._id }).select("+resumeData");
        const bytes = await readResumeBuffer(profile);
        const extractText = require("../utils/resumeParser");
        const profileFromResume = require("../utils/profileFromResume");
        const { text, links } = await extractText(bytes, { first: 5, includeLinks: true });
        return res.json({ fields: profileFromResume(text, links) });
    } catch (error) {
        return res.status(error.status === 404 ? 404 : 422).json({
            message: "Couldn't read the saved PDF. Try a text-based PDF or fill in the profile manually."
        });
    }
};

const uploadResume = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "Please upload a resume" });
        if (!isValidPdf(req.file.buffer)) return res.status(400).json({ message: "Invalid PDF file" });

        const oldProfile = await Profile.findOne({ userId: req.user._id });
        const resume = {
            filename: crypto.randomUUID() + ".pdf",
            originalName: cleanOriginalName(req.file.originalname),
            uploadedAt: new Date(),
            storage: "mongodb"
        };

        // Metadata and binary data are updated in a single MongoDB document.
        const profile = await Profile.findOneAndUpdate(
            { userId: req.user._id },
            { $set: { resume, resumeData: req.file.buffer } },
            { new: true, upsert: true, runValidators: true }
        );
        await removeLegacyResume(oldProfile?.resume);
        res.status(200).json({ message: "Resume uploaded successfully", resume: profile.resume, resumeAvailable: true });
    } catch (error) {
        // Log only a known error classification; never dump PDF bytes, credentials,
        // request bodies, usernames, or full database error messages.
        console.error("Resume upload failed", {
            name: error.name,
            code: typeof error.code === "number" ? error.code : undefined,
            validationFields: Object.keys(error.errors || {}).filter(field =>
                ["resume", "resumeData", "resume.filename", "resume.originalName", "resume.uploadedAt", "resume.storage", "userId"].includes(field))
        });
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: "Resume could not be validated. Please upload a valid PDF under 5 MB." });
        }
        if (error.code === 11000) {
            return res.status(409).json({ message: "A profile update conflicted with your upload. Please try again." });
        }
        return res.status(500).json({ message: "Failed to store resume. Please try again." });
    }
};

function sendResume(res, profile, buffer) {
    res.set("Cache-Control", "private, no-store");
    res.attachment(cleanOriginalName(profile.resume.originalName));
    res.type("application/pdf");
    return res.send(buffer);
}

const downloadResume = async (req, res) => {
    try {
        const profile = await Profile.findOne({ userId: req.user._id }).select("+resumeData");
        return sendResume(res, profile, await readResumeBuffer(profile));
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.status ? error.message : "Failed to download resume" });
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
        }).select("+resumeData");

        return sendResume(res, profile, await readResumeBuffer(profile));

    } catch (error) {
        return res.status(error.status || 500).json({ message: error.status ? error.message : "Failed to download resume" });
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
                $unset: { resume: 1, resumeData: 1 }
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

        await removeLegacyResume(profile.resume);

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
    autofillResume,
    updateProfile,
    getMyProfile,
    uploadResume,
    downloadResume,
    getApplicantProfile,
    downloadApplicantResume,
    deleteResume
};

