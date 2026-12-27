const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const upload = require("../middlewares/file.middleware")
const resumeController = require("../controllers/resume.controller")

const resumeRouter = Router()

// Every resume route requires login.
resumeRouter.use(authUser)

/** @route POST /api/resumes  – upload a PDF (form field "resume") and extract skills */
resumeRouter.post("/", upload.single("resume"), resumeController.uploadResumeController)

/** @route GET /api/resumes  – list my resumes */
resumeRouter.get("/", resumeController.getResumesController)

/** @route GET /api/resumes/:id  – one resume with extracted text */
resumeRouter.get("/:id", resumeController.getResumeController)

/** @route DELETE /api/resumes/:id */
resumeRouter.delete("/:id", resumeController.deleteResumeController)

module.exports = resumeRouter
