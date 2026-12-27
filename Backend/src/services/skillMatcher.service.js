/**
 * Skill matching, compatibility score and skill gap analysis (algorithmic, NOT AI).
 *
 * Compatibility score formula
 * ───────────────────────────
 *   Every skill found in the job description gets a WEIGHT:
 *       required skill  = 3 points
 *       preferred skill = 1 point
 *
 *   The candidate earns CREDIT for each skill:
 *       matched (exact skill in resume)                  = 100% of the weight
 *       partial (a closely related skill in the resume)  =  50% of the weight
 *       missing                                          =   0%
 *
 *   score = (points earned / total points possible) × 100
 *
 * Example: JD requires React, Node.js, Docker (3 × 3 = 9 points) and prefers GraphQL (1 point).
 *          Resume has React, Node.js and Vue.js-but-not-GraphQL.
 *          Earned = 3 + 3 + 0 + 0 = 6 of 10 → 60%.
 */

const { SKILL_BY_NAME } = require("../data/skills.data")

const WEIGHTS = { required: 3, preferred: 1 }
const CREDIT = { matched: 1, partial: 0.5, missing: 0 }

/** Two skills are "related" if they share at least one family in the dictionary. */
function areRelated(skillA, skillB) {
    const familiesA = SKILL_BY_NAME.get(skillA)?.families || []
    const familiesB = SKILL_BY_NAME.get(skillB)?.families || []
    return familiesA.some(family => familiesB.includes(family))
}

/**
 * Compare resume skills with job skills.
 * @param {Array<{name, category, mentions}>} resumeSkills
 * @param {Array<{name, category, mentions, importance}>} jobSkills
 */
function matchSkills(resumeSkills, jobSkills) {
    const resumeByName = new Map(resumeSkills.map(skill => [ skill.name, skill ]))

    const details = jobSkills.map(jobSkill => {
        const weight = WEIGHTS[ jobSkill.importance ] || WEIGHTS.required
        const base = {
            name: jobSkill.name,
            category: jobSkill.category,
            importance: jobSkill.importance,
            jobMentions: jobSkill.mentions,
            weight,
        }

        const resumeSkill = resumeByName.get(jobSkill.name)
        if (resumeSkill) {
            return {
                ...base,
                status: "matched",
                resumeMentions: resumeSkill.mentions,
                relatedSkills: [],
                earned: weight * CREDIT.matched,
            }
        }

        const relatedSkills = resumeSkills.filter(rs => areRelated(rs.name, jobSkill.name)).map(rs => rs.name)
        if (relatedSkills.length > 0) {
            return { ...base, status: "partial", resumeMentions: 0, relatedSkills, earned: weight * CREDIT.partial }
        }

        return { ...base, status: "missing", resumeMentions: 0, relatedSkills: [], earned: 0 }
    })

    const totalWeight = details.reduce((sum, d) => sum + d.weight, 0)
    const earnedWeight = details.reduce((sum, d) => sum + d.earned, 0)
    const score = totalWeight === 0 ? 0 : Math.round((earnedWeight / totalWeight) * 100)

    const count = (status, importance) =>
        details.filter(d => d.status === status && (!importance || d.importance === importance)).length

    const requiredTotal = details.filter(d => d.importance === "required").length
    const preferredTotal = details.length - requiredTotal

    const jobNames = new Set(jobSkills.map(s => s.name))
    const additionalSkills = resumeSkills.filter(s => !jobNames.has(s.name)).map(s => s.name)

    return {
        score,
        details,
        matched: details.filter(d => d.status === "matched"),
        partial: details.filter(d => d.status === "partial"),
        missing: details.filter(d => d.status === "missing"),
        additionalSkills,
        breakdown: {
            totalWeight,
            earnedWeight,
            weights: WEIGHTS,
            credit: CREDIT,
            required: {
                total: requiredTotal,
                matched: count("matched", "required"),
                partial: count("partial", "required"),
                missing: count("missing", "required"),
            },
            preferred: {
                total: preferredTotal,
                matched: count("matched", "preferred"),
                partial: count("partial", "preferred"),
                missing: count("missing", "preferred"),
            },
            explanation: [
                `The job description mentions ${details.length} recognized skills: ${requiredTotal} required (worth ${WEIGHTS.required} points each) and ${preferredTotal} preferred (worth ${WEIGHTS.preferred} point each), for a total of ${totalWeight} points.`,
                `You fully match ${count("matched")} skills (full points) and partially match ${count("partial")} through closely related skills (half points).`,
                `Points earned: ${earnedWeight} out of ${totalWeight}, so the score is ${earnedWeight} ÷ ${totalWeight} × 100 = ${score}%.`,
            ],
        },
    }
}

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

function gapPriority(status, importance) {
    if (status === "missing") return importance === "required" ? "high" : "medium"
    return importance === "required" ? "medium" : "low" // partial
}

/**
 * Turn the match result into a skill gap analysis.
 */
function buildGapAnalysis(match) {
    const strengths = match.matched
        .map(m => ({
            name: m.name,
            category: m.category,
            importance: m.importance,
            evidence: m.resumeMentions >= 2 ? "strong" : "listed",
        }))
        .sort((a, b) => (a.importance === b.importance ? 0 : a.importance === "required" ? -1 : 1))

    const gaps = [ ...match.missing, ...match.partial ]
        .map(g => ({
            name: g.name,
            category: g.category,
            importance: g.importance,
            status: g.status,
            relatedSkills: g.relatedSkills,
            jobMentions: g.jobMentions,
            priority: gapPriority(g.status, g.importance),
            pointsLost: g.weight - g.earned,
        }))
        // Highest priority first; inside a priority, the gap that costs the most points first.
        .sort((a, b) =>
            PRIORITY_ORDER[ a.priority ] - PRIORITY_ORDER[ b.priority ] ||
            b.pointsLost - a.pointsLost ||
            b.jobMentions - a.jobMentions)

    // Skills that need improvement: related-only knowledge, or required skills mentioned only once.
    const needsImprovement = [
        ...match.partial.map(p => ({
            name: p.name,
            reason: `You know ${p.relatedSkills.join(", ")}, which is related. Learn ${p.name} specifically to turn this into a full match.`,
        })),
        ...match.matched
            .filter(m => m.importance === "required" && m.resumeMentions < 2)
            .map(m => ({
                name: m.name,
                reason: `${m.name} is required but appears only once in your resume. Show it in a project or experience bullet point.`,
            })),
    ]

    // Which categories have the most missing points?
    const categoryGap = {}
    for (const g of [ ...match.missing, ...match.partial ]) {
        const lost = g.weight - g.earned
        categoryGap[ g.category ] = categoryGap[ g.category ] || { category: g.category, skills: [], pointsLost: 0 }
        categoryGap[ g.category ].skills.push(g.name)
        categoryGap[ g.category ].pointsLost += lost
    }
    const priorityAreas = Object.values(categoryGap).sort((a, b) => b.pointsLost - a.pointsLost)

    return { strengths, gaps, needsImprovement, priorityAreas }
}

/** Compare required experience/education with what the resume shows (informational only). */
function buildQualificationCheck(resumeAnalysis, jobAnalysis) {
    const checks = []

    const requiredYears = jobAnalysis.experience?.minYears
    if (requiredYears) {
        const resumeYears = resumeAnalysis.experience?.years
        checks.push({
            label: "Experience",
            required: `${requiredYears}+ years`,
            found: resumeYears ? `${resumeYears} years mentioned` : resumeAnalysis.experience?.hasInternship ? "Internship experience" : "Not stated",
            met: resumeYears ? resumeYears >= requiredYears : false,
        })
    }

    const jobLevels = jobAnalysis.education?.levels || []
    if (jobLevels.length) {
        const rank = { bachelor: 1, master: 2, doctorate: 3 }
        const needed = Math.min(...jobLevels.map(l => rank[ l ]))
        const resumeLevels = resumeAnalysis.education?.levels || []
        const best = resumeLevels.length ? Math.max(...resumeLevels.map(l => rank[ l ])) : 0
        checks.push({
            label: "Education",
            required: jobAnalysis.education.degrees.join(", "),
            found: resumeAnalysis.education?.degrees?.join(", ") || "Not detected",
            met: best >= needed,
        })
    }

    return checks
}

module.exports = { matchSkills, buildGapAnalysis, buildQualificationCheck, areRelated, WEIGHTS, CREDIT }
