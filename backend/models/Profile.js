const mongoose = require("mongoose");
const { isResumeDataSizeAllowed } = require("../services/resumeStorage");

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
    additionalLinks: {
        type: [{type: String, trim: true, maxlength: 1500, validate: value => {
            try {
                const url = new URL(value);
                return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password;
            } catch { return false; }
        }}],
        validate: values => values.length <= 40
    },
    resume: {
        filename: String,
        originalName: String,
        uploadedAt: Date,
        storage: { type: String, enum: ["mongodb"] }
    },
    // The bytes and metadata live together so replacements and deletions are atomic.
    // Never select this field when serializing normal profiles.
    resumeData: {
        type: Buffer,
        select: false,
        validate: { validator: isResumeDataSizeAllowed, message: "Resume exceeds 5 MB" }
    }
}, {
    timestamps: true,
    toJSON: { transform: (_doc, ret) => { delete ret.resumeData; return ret; } }
});

module.exports = mongoose.model("Profile", profileSchema);