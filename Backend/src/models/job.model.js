const mongoose = require("mongoose")

const jobSkillSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, required: true },
    mentions: { type: Number, default: 1 },
    importance: { type: String, enum: [ "required", "preferred" ], default: "required" },
}, { _id: false })

/**
 * A job description pasted by the user, and the requirements extracted from it.
 */
const jobSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true, index: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, trim: true, default: "" },
    text: { type: String, required: true },
    skills: [ jobSkillSchema ],
    requiredCount: { type: Number, default: 0 },
    preferredCount: { type: Number, default: 0 },
    experience: {
        minYears: { type: Number, default: null },
    },
    education: {
        degrees: [ String ],
        levels: [ String ],
        fields: [ String ],
    },
    wordCount: Number,
}, { timestamps: true })

module.exports = mongoose.model("JobDescription", jobSchema)
