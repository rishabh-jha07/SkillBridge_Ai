const mongoose = require("mongoose")

const Mixed = mongoose.Schema.Types.Mixed

/** One job skill and how the resume compares to it. */
const skillResultSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: String,
    importance: { type: String, enum: [ "required", "preferred" ] },
    weight: Number,
    earned: Number,
    resumeMentions: Number,
    relatedSkills: [ String ],
}, { _id: false })

const gapSchema = new mongoose.Schema({
    name: String,
    category: String,
    importance: String,
    status: { type: String, enum: [ "missing", "partial" ] },
    relatedSkills: [ String ],
    jobMentions: Number,
    priority: { type: String, enum: [ "high", "medium", "low" ] },
    pointsLost: Number,
}, { _id: false })

const qualificationCheckSchema = new mongoose.Schema({
    label: String,
    required: { type: String },
    found: String,
    met: Boolean,
}, { _id: false })

const learningItemSchema = new mongoose.Schema({
    skill: String,
    category: String,
    priority: String,
    status: String,
    reason: String,
    steps: [ String ],
    estimatedWeeks: Number,
    resource: { label: String, url: String },
}, { _id: false })

/**
 * The result of comparing one resume with one job description.
 * Names/titles are copied in ("snapshot") so history still makes sense
 * if the user later deletes the resume or job description.
 */
const analysisSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true, index: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: "Resume" },
    job: { type: mongoose.Schema.Types.ObjectId, ref: "JobDescription" },
    resumeName: String,
    jobTitle: String,
    company: String,

    // Algorithmic results
    score: { type: Number, min: 0, max: 100, required: true },
    breakdown: Mixed,
    matchedSkills: [ skillResultSchema ],
    partialSkills: [ skillResultSchema ],
    missingSkills: [ skillResultSchema ],
    additionalSkills: [ String ],
    gapAnalysis: {
        strengths: [ { _id: false, name: String, category: String, importance: String, evidence: String } ],
        gaps: [ gapSchema ],
        needsImprovement: [ { _id: false, name: String, reason: String } ],
        priorityAreas: [ { _id: false, category: String, skills: [ String ], pointsLost: Number } ],
    },
    qualificationChecks: [ qualificationCheckSchema ],
    recommendations: {
        learningPath: [ learningItemSchema ],
        projectIdea: { title: String, description: String, skills: [ String ] },
        practiceAreas: [ String ],
        careerGuidance: [ String ],
    },

    // Optional AI-generated learning plan (Gemini), created on request
    aiPlan: { type: Mixed, default: null },
    aiPlanGeneratedAt: Date,
}, { timestamps: true })

module.exports = mongoose.model("Analysis", analysisSchema)
