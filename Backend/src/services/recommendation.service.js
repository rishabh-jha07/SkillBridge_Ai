/**
 * Personalized recommendations (rule-based, NOT AI).
 *
 * Recommendations are built ONLY from the skill gap analysis of one resume + job pair:
 *  - one learning card per gap (highest priority first), using a playbook for the skill's category
 *  - a practice project that combines the top missing skills with the candidate's existing strengths
 *  - practice areas and career guidance based on the score and the gaps
 *
 * The optional AI learning plan (Gemini) lives in ai.service.js and is requested separately.
 */

const { SKILL_BY_NAME, CATEGORIES: C } = require("../data/skills.data")

// What to do to learn a skill, by category. `weeks` is a rough estimate for a student.
const PLAYBOOK = {
    [ C.LANG ]: { weeks: 4, steps: [ "Learn the syntax, data types and control flow", "Solve 20–30 easy/medium problems in this language", "Rewrite one of your existing projects (or a module of it) in it" ] },
    [ C.FRONTEND ]: { weeks: 3, steps: [ "Complete the official tutorial", "Rebuild a page or component from one of your projects with it", "Deploy the result and link it from your resume" ] },
    [ C.BACKEND ]: { weeks: 3, steps: [ "Follow the official getting-started guide", "Build a small CRUD API with authentication and validation", "Connect it to a database and document the endpoints" ] },
    [ C.DB ]: { weeks: 2, steps: [ "Learn schema design and basic CRUD queries", "Practise joins/aggregations and indexes", "Use it as the database of a small project" ] },
    [ C.CLOUD ]: { weeks: 2, steps: [ "Learn the core concepts with a free-tier or local setup", "Containerize or deploy one of your projects with it", "Write the setup steps in your project README" ] },
    [ C.DATA ]: { weeks: 4, steps: [ "Learn the fundamentals through a structured course or the official tutorials", "Work through a public dataset (e.g. from Kaggle) end to end", "Publish the notebook or dashboard with a clear write-up" ] },
    [ C.MOBILE ]: { weeks: 4, steps: [ "Set up the toolchain and build the starter app", "Build a small app with navigation, forms and an API call", "Publish a demo video or APK link on your resume" ] },
    [ C.TESTING ]: { weeks: 1, steps: [ "Learn how to write and run tests with it", "Add tests for the core logic of one of your projects", "Run the tests automatically (e.g. in CI)" ] },
    [ C.TOOLS ]: { weeks: 1, steps: [ "Learn the core workflow and commands", "Use it daily in your next project", "Mention how you used it in a resume bullet point" ] },
    [ C.CONCEPTS ]: { weeks: 3, steps: [ "Study the core theory from a standard resource", "Practise with interview-style questions", "Explain one of your projects using these concepts" ] },
}

const DEFAULT_PLAYBOOK = { weeks: 2, steps: [ "Learn the fundamentals from the official documentation", "Apply it in a small hands-on project", "Add the project to your resume" ] }

function resourceFor(skillName) {
    const docs = SKILL_BY_NAME.get(skillName)?.docs
    if (docs) return { label: `${skillName} official guide`, url: docs }
    return {
        label: `Search: ${skillName} documentation`,
        url: `https://www.google.com/search?q=${encodeURIComponent(`${skillName} official documentation tutorial`)}`,
    }
}

function reasonFor(gap) {
    const need = gap.importance === "required" ? "listed as a required skill" : "listed as a preferred skill"
    if (gap.status === "partial") {
        return `${gap.name} is ${need}. You already know ${gap.relatedSkills.join(", ")}, so much of your knowledge will transfer.`
    }
    return `${gap.name} is ${need} in this job description and was not found in your resume.`
}

/** Pick a project type that fits the categories of the skills to practise. */
function projectTypeFor(categories) {
    const has = (c) => categories.includes(c)
    if (has(C.DATA)) return "data analysis or machine learning project on a public dataset"
    if (has(C.MOBILE)) return "mobile app that consumes a REST API"
    if (has(C.CLOUD) && (has(C.BACKEND) || has(C.FRONTEND))) return "full-stack web app that is containerized and deployed to the cloud"
    if (has(C.FRONTEND) && (has(C.BACKEND) || has(C.DB))) return "full-stack web application"
    if (has(C.FRONTEND)) return "responsive frontend application"
    if (has(C.BACKEND) || has(C.DB)) return "backend REST API service with a database"
    if (has(C.CLOUD)) return "deployment pipeline for one of your existing projects"
    if (has(C.TESTING)) return "test suite for one of your existing projects"
    return "small end-to-end project"
}

/**
 * @param {object} params
 * @param {object} params.match   result of matchSkills()
 * @param {object} params.gapAnalysis result of buildGapAnalysis()
 * @param {Array}  params.qualificationChecks result of buildQualificationCheck()
 */
function buildRecommendations({ match, gapAnalysis, qualificationChecks = [] }) {
    const { gaps, strengths, needsImprovement } = gapAnalysis

    // 1. Learning cards for the top gaps.
    const learningPath = gaps.slice(0, 8).map(gap => {
        const playbook = PLAYBOOK[ gap.category ] || DEFAULT_PLAYBOOK
        const weeks = gap.status === "partial" ? Math.max(1, Math.ceil(playbook.weeks / 2)) : playbook.weeks
        return {
            skill: gap.name,
            category: gap.category,
            priority: gap.priority,
            status: gap.status,
            reason: reasonFor(gap),
            steps: playbook.steps,
            estimatedWeeks: weeks,
            resource: resourceFor(gap.name),
        }
    })

    // 2. A practice project combining up to 3 gap skills with up to 2 existing strengths.
    let projectIdea = null
    const projectGaps = gaps.slice(0, 3)
    if (projectGaps.length) {
        const projectStrengths = strengths.slice(0, 2).map(s => s.name)
        const type = projectTypeFor(projectGaps.map(g => g.category))
        const skills = [ ...projectGaps.map(g => g.name), ...projectStrengths ]
        projectIdea = {
            title: `Build a ${type}`,
            description: `Use ${projectGaps.map(g => g.name).join(", ")}${projectStrengths.length ? ` together with your existing ${projectStrengths.join(" and ")} skills` : ""}. Put the code on GitHub with a README and add it to your resume, so the new skills are backed by evidence.`,
            skills,
        }
    }

    // 3. Practice areas: categories that lose the most points.
    const practiceAreas = gapAnalysis.priorityAreas.slice(0, 4).map(area =>
        `${area.category}: ${area.skills.join(", ")}`
    )

    // 4. Career guidance based on the score, gaps and qualification checks.
    const guidance = []
    const highGaps = gaps.filter(g => g.priority === "high").map(g => g.name)

    if (match.score >= 75) {
        guidance.push(`Your profile is a strong fit (${match.score}%). You can apply now; prepare to discuss projects that use ${strengths.slice(0, 3).map(s => s.name).join(", ") || "your key skills"}.`)
    } else if (match.score >= 50) {
        guidance.push(`Your profile is a moderate fit (${match.score}%). Closing ${highGaps.length ? `the high-priority gaps (${highGaps.slice(0, 4).join(", ")})` : "the remaining gaps"} would make your application considerably stronger.`)
    } else {
        guidance.push(`Your profile currently covers less than half of this role's skill requirements (${match.score}%). Focus on the high-priority skills first, or look at related roles that match your existing strengths.`)
    }

    if (highGaps.length > 0) {
        const totalWeeks = learningPath.filter(l => l.priority === "high").reduce((sum, l) => sum + l.estimatedWeeks, 0)
        guidance.push(`Estimated time to cover the high-priority gaps: about ${totalWeeks} week(s) of focused study, learning them one after another.`)
    }

    const weakEvidence = needsImprovement.filter(n => !match.partial.some(p => p.name === n.name)).map(n => n.name)
    if (weakEvidence.length) {
        guidance.push(`You have ${weakEvidence.join(", ")}, but your resume mentions them only once. Add project bullet points that show how you used them.`)
    }

    for (const check of qualificationChecks) {
        if (!check.met) {
            guidance.push(`${check.label}: the job asks for ${check.required}; your resume shows "${check.found}". ${check.label === "Experience" ? "Highlight internships, freelance work and substantial projects to compensate." : "Make sure your degree is clearly stated in the education section."}`)
        }
    }

    if (match.additionalSkills.length) {
        guidance.push(`Skills you have that this job does not ask for: ${match.additionalSkills.slice(0, 6).join(", ")}. Keep them on your resume, but put the job's required skills first.`)
    }

    return { learningPath, projectIdea, practiceAreas, careerGuidance: guidance }
}

module.exports = { buildRecommendations }
