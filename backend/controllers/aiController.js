const Profile = require("../models/Profile");
const Job = require("../models/Job");
const ResumeAnalysis = require("../models/ResumeAnalysis");

const mongoose = require("mongoose");
const path = require("path");

const extractResumeText = require("../utils/resumeParser");

const {
    extractSkills,
    matchJob,
    generateSuggestions
} = require("../utils/jobMatcher");

const resumeDirectory = path.join(
    __dirname,
    "../uploads/resumes"
);


const readCandidateResume = async (userId) => {

    const profile = await Profile.findOne({
        userId
    });

    if (!profile?.resume?.filename) {

        const error = new Error(
            "Please upload your resume first"
        );

        error.status = 404;
        throw error;
    }

    const filePath = path.join(
        resumeDirectory,
        path.basename(profile.resume.filename)
    );

    let resumeText;

    try {

        resumeText = await extractResumeText(filePath);

    } catch (error) {

        if (error.code === "ENOENT") {

            const missing = new Error("Resume file not found");
            missing.status = 404;
            throw missing;
        }

        const invalid = new Error("Unable to read resume PDF");
        invalid.status = 422;
        throw invalid;
    }

    if (!resumeText) {

        const error = new Error(
            "No readable text found in resume"
        );

        error.status = 422;
        throw error;
    }

    return resumeText;
};

const analyzeResume = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const job = await Job.findOne({ _id: id, status: "open" })
            .populate("company", "name");

        if (!job) {

            return res.status(404).json({
                message: "Open job not found"
            });
        }

        const resumeText = await readCandidateResume(
            req.user._id
        );

        const extractedSkills = extractSkills(resumeText);

        const result = matchJob(
            extractedSkills,
            job.requirements,
            resumeText
        );

        const suggestions = generateSuggestions(
            result.missingSkills,
            resumeText
        );

        const analysis = await ResumeAnalysis.create({

            userId: req.user._id,
            jobId: job._id,
            extractedSkills,
            ...result,
            suggestions
        });

        res.status(200).json({

            message: "Resume analyzed successfully",
            job,
            analysis
        });

    } catch (error) {

        res.status(error.status || 500).json({

            message: error.status
                ? error.message
                : "Resume analysis failed"
        });
    }
};

const recommendJobs = async (req, res) => {

    try {

        const resumeText = await readCandidateResume(
            req.user._id
        );

        const extractedSkills = extractSkills(resumeText);

        const jobs = await Job.find({
            status: "open"
        })
        .populate("company", "name logo location")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean();

        const recommendations = jobs.map(job => {

            const result = matchJob(
                extractedSkills,
                job.requirements,
                resumeText
            );

            return {
                job,
                ...result
            };
        });

        recommendations.sort(
            (a, b) =>
                (b.matchScore ?? -1) -
                (a.matchScore ?? -1)
        );

        res.status(200).json({

            message: "Job recommendations generated",
            extractedSkills,
            recommendations: recommendations.slice(0, 20)
        });

    } catch (error) {

        res.status(error.status || 500).json({

            message: error.status
                ? error.message
                : "Failed to generate recommendations"
        });
    }
};

const getAnalysisHistory = async (req, res) => {

    try {

        const analyses = await ResumeAnalysis.find({
            userId: req.user._id
        })
        .populate("jobId", "title location")
        .sort({ createdAt: -1 })
        .limit(50);

        res.status(200).json({

            message: "Analysis history fetched",
            analyses
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch analysis history"
        });
    }
};


const deleteAnalysisHistory = async (req, res) => {

    try {

        await ResumeAnalysis.deleteMany({
            userId: req.user._id
        });

        res.status(200).json({
            message: "Analysis history deleted"
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to delete analysis history"
        });
    }
};


module.exports = {
    analyzeResume,
    recommendJobs,
    getAnalysisHistory,
    deleteAnalysisHistory
};