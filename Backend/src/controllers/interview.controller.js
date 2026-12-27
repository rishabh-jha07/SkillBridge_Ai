const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const { extractPdfText } = require("../services/pdf.service")
const interviewReportModel = require("../models/interviewReport.model")
const AppError = require("../utils/AppError")


/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 * AI feature: requires GOOGLE_GENAI_API_KEY.
 */
async function generateInterViewReportController(req, res) {

    const jobDescription = (req.body?.jobDescription || "").trim()
    const selfDescription = (req.body?.selfDescription || "").trim()

    if (jobDescription.length < 50) {
        throw new AppError("Please paste the full job description (at least 50 characters).", 400)
    }
    if (!req.file && !selfDescription) {
        throw new AppError("Upload a resume or write a short self-description.", 400)
    }

    const resume = req.file ? await extractPdfText(req.file.buffer) : ""

    const interViewReportByAi = await generateInterviewReport({
        resume,
        selfDescription,
        jobDescription
    })

    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        resume,
        selfDescription,
        jobDescription,
        ...interViewReportByAi
    })

    res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport
    })

}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        throw new AppError("Interview report not found.", 404)
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params

    // Ownership check: users can only generate PDFs from their own reports.
    const interviewReport = await interviewReportModel.findOne({ _id: interviewReportId, user: req.user.id })

    if (!interviewReport) {
        throw new AppError("Interview report not found.", 404)
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)
}

module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }
