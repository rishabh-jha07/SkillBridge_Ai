/**
 * Runs the full SkillBridge pipeline on an already-analyzed resume and job description:
 *   match skills → compatibility score → gap analysis → qualification check → recommendations
 *
 * Everything here is deterministic: the same input always gives the same result.
 */

const { matchSkills, buildGapAnalysis, buildQualificationCheck } = require("./skillMatcher.service")
const { buildRecommendations } = require("./recommendation.service")

function runSkillAnalysis(resumeAnalysis, jobAnalysis) {
    const match = matchSkills(resumeAnalysis.skills, jobAnalysis.skills)
    const gapAnalysis = buildGapAnalysis(match)
    const qualificationChecks = buildQualificationCheck(resumeAnalysis, jobAnalysis)
    const recommendations = buildRecommendations({ match, gapAnalysis, qualificationChecks })

    const strip = ({ name, category, importance, weight, earned, resumeMentions, relatedSkills }) =>
        ({ name, category, importance, weight, earned, resumeMentions, relatedSkills })

    return {
        score: match.score,
        breakdown: match.breakdown,
        matchedSkills: match.matched.map(strip),
        partialSkills: match.partial.map(strip),
        missingSkills: match.missing.map(strip),
        additionalSkills: match.additionalSkills,
        gapAnalysis,
        qualificationChecks,
        recommendations,
    }
}

module.exports = { runSkillAnalysis }
