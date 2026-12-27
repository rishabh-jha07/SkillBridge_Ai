const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const { notFound, errorHandler } = require("./middlewares/error.middleware")

const app = express()

app.use(express.json({ limit: "1mb" }))
app.use(cookieParser())
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}))

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")
const resumeRouter = require("./routes/resume.routes")
const jobRouter = require("./routes/job.routes")
const analysisRouter = require("./routes/analysis.routes")
const dashboardRouter = require("./routes/dashboard.routes")

/* health check */
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "SkillBridge API" })
})

/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/resumes", resumeRouter)
app.use("/api/jobs", jobRouter)
app.use("/api/analyses", analysisRouter)
app.use("/api/dashboard", dashboardRouter)
app.use("/api/interview", interviewRouter)

/* 404 + centralized error handling (must be last) */
app.use(notFound)
app.use(errorHandler)

module.exports = app
