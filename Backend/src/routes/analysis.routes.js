const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { validateBody } = require("../middlewares/validate.middleware")
const { analysisSchema } = require("../validators/schemas")
const analysisController = require("../controllers/analysis.controller")

const analysisRouter = Router()

analysisRouter.use(authUser)

/** @route POST /api/analyses  – compare a resume with a job description { resumeId, jobId } */
analysisRouter.post("/", validateBody(analysisSchema), analysisController.createAnalysisController)

/** @route GET /api/analyses  – analysis history */
analysisRouter.get("/", analysisController.getAnalysesController)

/** @route GET /api/analyses/:id  – full report */
analysisRouter.get("/:id", analysisController.getAnalysisController)

/** @route DELETE /api/analyses/:id */
analysisRouter.delete("/:id", analysisController.deleteAnalysisController)

/** @route POST /api/analyses/:id/ai-plan  – optional AI learning plan (Gemini) */
analysisRouter.post("/:id/ai-plan", analysisController.generateAiPlanController)

module.exports = analysisRouter
