const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { validateBody } = require("../middlewares/validate.middleware")
const { jobSchema } = require("../validators/schemas")
const jobController = require("../controllers/job.controller")

const jobRouter = Router()

jobRouter.use(authUser)

/** @route POST /api/jobs  – analyze and save a job description { title?, company?, text } */
jobRouter.post("/", validateBody(jobSchema), jobController.createJobController)

/** @route GET /api/jobs  – list my job descriptions */
jobRouter.get("/", jobController.getJobsController)

/** @route GET /api/jobs/:id */
jobRouter.get("/:id", jobController.getJobController)

/** @route DELETE /api/jobs/:id */
jobRouter.delete("/:id", jobController.deleteJobController)

module.exports = jobRouter
