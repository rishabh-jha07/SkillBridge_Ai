const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { getDashboardController } = require("../controllers/dashboard.controller")

const dashboardRouter = Router()

/** @route GET /api/dashboard  – dashboard summary for the logged-in user */
dashboardRouter.get("/", authUser, getDashboardController)

module.exports = dashboardRouter
