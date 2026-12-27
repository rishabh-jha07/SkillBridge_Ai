const analysisModel = require("../models/analysis.model")
const resumeModel = require("../models/resume.model")
const jobModel = require("../models/job.model")
const userModel = require("../models/user.model")
const { isAiConfigured } = require("../services/ai.service")

/**
 * @route GET /api/dashboard
 * Everything the dashboard shows, computed from the user's real data.
 */
async function getDashboardController(req, res) {
    const userId = req.user.id

    const [ user, resumeCount, jobCount, analysisCount, latestResume, latestAnalysis, recentAnalyses, allScores ] = await Promise.all([
        userModel.findById(userId),
        resumeModel.countDocuments({ user: userId }),
        jobModel.countDocuments({ user: userId }),
        analysisModel.countDocuments({ user: userId }),
        resumeModel.findOne({ user: userId }).sort({ createdAt: -1 }),
        analysisModel.findOne({ user: userId }).sort({ createdAt: -1 }),
        analysisModel.find({ user: userId }).sort({ createdAt: -1 }).limit(5).select("jobTitle company score createdAt"),
        analysisModel.find({ user: userId }).select("score missingSkills.name missingSkills.importance"),
    ])

    // Skills that are missing most often across all analyses = the best things to learn next.
    const missingCounts = {}
    for (const a of allScores) {
        for (const s of a.missingSkills) {
            missingCounts[ s.name ] = missingCounts[ s.name ] || { name: s.name, count: 0, required: 0 }
            missingCounts[ s.name ].count++
            if (s.importance === "required") missingCounts[ s.name ].required++
        }
    }
    const recommendedSkills = Object.values(missingCounts)
        .sort((a, b) => b.required - a.required || b.count - a.count)
        .slice(0, 8)

    const averageScore = allScores.length
        ? Math.round(allScores.reduce((sum, a) => sum + a.score, 0) / allScores.length)
        : null

    res.json({
        user: user ? { username: user.username, email: user.email, memberSince: user.createdAt } : null,
        counts: { resumes: resumeCount, jobs: jobCount, analyses: analysisCount },
        latestResume: latestResume ? {
            _id: latestResume._id,
            fileName: latestResume.fileName,
            skillsCount: latestResume.skills.length,
            topSkills: latestResume.skills.slice(0, 8).map(s => s.name),
            education: latestResume.education,
            createdAt: latestResume.createdAt,
        } : null,
        latestAnalysis: latestAnalysis ? {
            _id: latestAnalysis._id,
            jobTitle: latestAnalysis.jobTitle,
            company: latestAnalysis.company,
            score: latestAnalysis.score,
            matched: latestAnalysis.matchedSkills.length,
            partial: latestAnalysis.partialSkills.length,
            missing: latestAnalysis.missingSkills.length,
            topGaps: latestAnalysis.gapAnalysis.gaps.slice(0, 5).map(g => ({ name: g.name, priority: g.priority })),
            createdAt: latestAnalysis.createdAt,
        } : null,
        recentAnalyses,
        averageScore,
        recommendedSkills,
        aiAvailable: isAiConfigured(),
    })
}

module.exports = { getDashboardController }
