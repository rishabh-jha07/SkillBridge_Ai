const analysisModel = require("../models/analysis.model")
const resumeModel = require("../models/resume.model")
const jobModel = require("../models/job.model")
const { runSkillAnalysis } = require("../services/analysis.service")
const { generateLearningPlan, isAiConfigured } = require("../services/ai.service")
const AppError = require("../utils/AppError")

/**
 * @route POST /api/analyses   body: { resumeId, jobId }
 * Compare a saved resume with a saved job description and store the report.
 */
async function createAnalysisController(req, res) {
    const { resumeId, jobId } = req.body

    const [ resume, job ] = await Promise.all([
        resumeModel.findOne({ _id: resumeId, user: req.user.id }),
        jobModel.findOne({ _id: jobId, user: req.user.id }),
    ])
    if (!resume) throw new AppError("Resume not found.", 404)
    if (!job) throw new AppError("Job description not found.", 404)

    const result = runSkillAnalysis(resume.toObject(), job.toObject())

    const analysis = await analysisModel.create({
        user: req.user.id,
        resume: resume._id,
        job: job._id,
        resumeName: resume.fileName,
        jobTitle: job.title,
        company: job.company,
        ...result,
    })

    res.status(201).json({
        message: `Analysis complete: ${result.score}% compatibility.`,
        analysis,
    })
}

/** @route GET /api/analyses  – history (summary fields only) */
async function getAnalysesController(req, res) {
    const analyses = await analysisModel
        .find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .select("resumeName jobTitle company score matchedSkills.name partialSkills.name missingSkills.name createdAt")
    res.json({ analyses })
}

/** @route GET /api/analyses/:id  – full report */
async function getAnalysisController(req, res) {
    const analysis = await analysisModel.findOne({ _id: req.params.id, user: req.user.id })
    if (!analysis) throw new AppError("Analysis not found.", 404)
    res.json({ analysis, aiAvailable: isAiConfigured() })
}

/** @route DELETE /api/analyses/:id */
async function deleteAnalysisController(req, res) {
    const analysis = await analysisModel.findOneAndDelete({ _id: req.params.id, user: req.user.id })
    if (!analysis) throw new AppError("Analysis not found.", 404)
    res.json({ message: "Analysis deleted." })
}

/**
 * @route POST /api/analyses/:id/ai-plan
 * Ask Gemini for a week-by-week learning plan based on this analysis (AI feature, optional).
 */
async function generateAiPlanController(req, res) {
    const analysis = await analysisModel.findOne({ _id: req.params.id, user: req.user.id })
    if (!analysis) throw new AppError("Analysis not found.", 404)

    const aiPlan = await generateLearningPlan({
        jobTitle: analysis.jobTitle,
        score: analysis.score,
        matched: analysis.matchedSkills.map(s => s.name),
        partial: analysis.partialSkills,
        missing: analysis.missingSkills,
        qualificationChecks: analysis.qualificationChecks,
    })

    analysis.aiPlan = aiPlan
    analysis.aiPlanGeneratedAt = new Date()
    await analysis.save()

    res.json({ message: "AI learning plan generated.", aiPlan, aiPlanGeneratedAt: analysis.aiPlanGeneratedAt })
}

module.exports = {
    createAnalysisController,
    getAnalysesController,
    getAnalysisController,
    deleteAnalysisController,
    generateAiPlanController,
}
