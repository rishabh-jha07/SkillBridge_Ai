const mongoose = require("mongoose")

const extractedSkillSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, required: true },
    mentions: { type: Number, default: 1 },
}, { _id: false })

/**
 * An uploaded resume and the information extracted from it.
 * The PDF itself is not stored, only its text and the analysis.
 */
const resumeSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true, index: true },
    fileName: { type: String, required: true },
    fileSize: { type: Number },
    text: { type: String, required: true, select: false },
    skills: [ extractedSkillSchema ],
    experience: {
        years: { type: Number, default: null },
        hasInternship: { type: Boolean, default: false },
        hasProjects: { type: Boolean, default: false },
    },
    education: {
        degrees: [ String ],
        levels: [ String ],
        fields: [ String ],
    },
    sections: {
        projects: Boolean,
        experience: Boolean,
        internships: Boolean,
        certifications: Boolean,
        achievements: Boolean,
    },
    wordCount: Number,
}, { timestamps: true })

module.exports = mongoose.model("Resume", resumeSchema)
