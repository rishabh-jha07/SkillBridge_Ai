const jobModel = require("../models/job.model")
const { analyzeJobText, groupByCategory } = require("../services/skillExtractor.service")
const AppError = require("../utils/AppError")

const withGroups = (job) => {
    const obj = job.toObject ? job.toObject() : job
    return { ...obj, skillsByCategory: groupByCategory(obj.skills || []) }
}

/**
 * @route POST /api/jobs   body: { title?, company?, text }
 * Analyze a pasted job description and save it.
 */
async function createJobController(req, res) {
    const { title, company, text } = req.body
    const analysis = analyzeJobText(text)

    if (analysis.skills.length === 0) {
        throw new AppError("No technical skills could be identified in this job description. Make sure you pasted the requirements section.", 422)
    }

    const job = await jobModel.create({
        user: req.user.id,
        title: title || analysis.suggestedTitle || "Untitled role",
        company,
        text,
        skills: analysis.skills,
        requiredCount: analysis.requiredCount,
        preferredCount: analysis.preferredCount,
        experience: analysis.experience,
        education: analysis.education,
        wordCount: analysis.wordCount,
    })

    res.status(201).json({
        message: `Job description analyzed: ${analysis.requiredCount} required and ${analysis.preferredCount} preferred skills found.`,
        job: withGroups(job),
    })
}

/** @route GET /api/jobs */
async function getJobsController(req, res) {
    const jobs = await jobModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-text")
    res.json({ jobs: jobs.map(withGroups) })
}

/** @route GET /api/jobs/:id */
async function getJobController(req, res) {
    const job = await jobModel.findOne({ _id: req.params.id, user: req.user.id })
    if (!job) throw new AppError("Job description not found.", 404)
    res.json({ job: withGroups(job) })
}

/** @route DELETE /api/jobs/:id */
async function deleteJobController(req, res) {
    const job = await jobModel.findOneAndDelete({ _id: req.params.id, user: req.user.id })
    if (!job) throw new AppError("Job description not found.", 404)
    res.json({ message: "Job description deleted." })
}

module.exports = { createJobController, getJobsController, getJobController, deleteJobController }
