const mongoose = require("mongoose");

const resumeAnalysisSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
        required: true
    },

    extractedSkills: [String],

    matchedSkills: [String],

    missingSkills: [String],

    matchScore: {
        type: Number,
        min: 0,
        max: 100,
        default: null
    },

    totalSkills: Number,

    suggestions: [String],

    aiFeedback: {
        type: String,
        default: ""
    }

}, { timestamps: true });

resumeAnalysisSchema.index({
    userId: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    "ResumeAnalysis",
    resumeAnalysisSchema
);