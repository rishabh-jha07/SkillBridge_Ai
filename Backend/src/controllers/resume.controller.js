const resumeModel = require("../models/resume.model")
const { extractPdfText } = require("../services/pdf.service")
const { analyzeResumeText, groupByCategory } = require("../services/skillExtractor.service")
const AppError = require("../utils/AppError")

const withGroups = (resume) => {
    const obj = resume.toObject ? resume.toObject() : resume
    return { ...obj, skillsByCategory: groupByCategory(obj.skills || []) }
}

/**
 * @route POST /api/resumes   (multipart/form-data, field "resume")
 * Upload a PDF resume, extract its text and skills, and save the result.
 */
async function uploadResumeController(req, res) {
    if (!req.file) {
        throw new AppError("Please choose a PDF resume to upload.", 400)
    }

    const text = await extractPdfText(req.file.buffer)
    const analysis = analyzeResumeText(text)

    const resume = await resumeModel.create({
        user: req.user.id,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        text,
        skills: analysis.skills,
        experience: analysis.experience,
        education: analysis.education,
        sections: analysis.sections,
        wordCount: analysis.wordCount,
    })

    const result = withGroups(resume)
    delete result.text

    res.status(201).json({
        message: analysis.skills.length
            ? `Resume analyzed: ${analysis.skills.length} skills identified.`
            : "Resume uploaded, but no technical skills from our skill dictionary were found.",
        resume: result,
    })
}

/** @route GET /api/resumes  – all resumes of the logged-in user (newest first) */
async function getResumesController(req, res) {
    const resumes = await resumeModel.find({ user: req.user.id }).sort({ createdAt: -1 })
    res.json({ resumes: resumes.map(withGroups) })
}

/** @route GET /api/resumes/:id  – one resume, including its extracted text */
async function getResumeController(req, res) {
    const resume = await resumeModel.findOne({ _id: req.params.id, user: req.user.id }).select("+text")
    if (!resume) throw new AppError("Resume not found.", 404)
    res.json({ resume: withGroups(resume) })
}

/** @route DELETE /api/resumes/:id */
async function deleteResumeController(req, res) {
    const resume = await resumeModel.findOneAndDelete({ _id: req.params.id, user: req.user.id })
    if (!resume) throw new AppError("Resume not found.", 404)
    res.json({ message: "Resume deleted." })
}

module.exports = { uploadResumeController, getResumesController, getResumeController, deleteResumeController }
