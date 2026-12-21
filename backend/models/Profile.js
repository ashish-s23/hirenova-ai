const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    phone: {
        type: String,
        trim: true
    },
    bio: {
        type: String,
        trim: true
    },
    skills: [{
        type: String,
        trim: true
    }],
    education: [{
        institution: String,
        degree: String,
        fieldOfStudy: String,
        startYear: Number,
        endYear: Number
    }],
    experience: [{
        company: String,
        position: String,
        duration: String,
        description: String
    }],
    location: {
        type: String
    },
    github: {
        type: String
    },
    linkedin: {
        type: String
    },
    portfolio: {
        type: String
    },
    resume: {
        filename: String,
        originalName: String,
        uploadedAt: Date
    }
}, { timestamps: true });

module.exports = mongoose.model("Profile", profileSchema);