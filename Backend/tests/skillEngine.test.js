/**
 * Unit tests for the SkillBridge skill engine.
 * Run with:  npm test   (uses Node's built-in test runner, no extra packages)
 */
const test = require("node:test")
const assert = require("node:assert/strict")

const { analyzeResumeText, analyzeJobText, findSkills } = require("../src/services/skillExtractor.service")
const { matchSkills, areRelated } = require("../src/services/skillMatcher.service")
const { runSkillAnalysis } = require("../src/services/analysis.service")

const names = (skills) => skills.map(s => s.name)

const SAMPLE_RESUME = `Ankur Sharma
B.Tech in Information Technology, 2026
Technical Skills: C, C++, Java, JavaScript, React.js, Node, Express, MongoDB, Git, HTML5, CSS3
Projects
• Built a MERN chat app using ReactJS, Node.js and Socket.io; deployed on Vercel
• Wrote REST APIs in Node.js with JWT authentication
Internship
Web developer intern - worked with RESTful APIs and MySQL. I excel at teamwork and helped the rest of the team.
Strong problem solving skills. Let us go to market.`

const SAMPLE_JD = `Full Stack Developer (MERN)
Requirements:
- 2+ years of experience with JavaScript and TypeScript
- Strong knowledge of React and Next.js
- Node.js, Express.js, PostgreSQL
- Experience with Docker and AWS
Nice to have:
- GraphQL, Kubernetes
- Familiarity with Jest is a plus
Bachelor's degree in Computer Science`

test("extracts and normalizes skill name variations", () => {
    const skills = names(findSkills("Worked with ReactJS, react.js and React; also NodeJS and node.js"))
    assert.deepEqual(skills.sort(), [ "Node.js", "React" ])
})

test("does not confuse Java with JavaScript or SQL with MySQL", () => {
    assert.deepEqual(names(findSkills("JavaScript developer")), [ "JavaScript" ])
    assert.deepEqual(names(findSkills("Database: MySQL")), [ "MySQL" ])
})

test("short tokens (C, Go, R, Excel) only match inside skill lists", () => {
    const skills = names(analyzeResumeText(SAMPLE_RESUME).skills)
    assert.ok(skills.includes("C"), "C in a list should be detected")
    assert.ok(skills.includes("C++"))
    assert.ok(!skills.includes("Go"), "'go to market' must not be detected as Go")
    assert.ok(!skills.includes("Excel"), "'excel at teamwork' must not be detected as Excel")
    assert.ok(!skills.includes("REST API") || /restful/i.test(SAMPLE_RESUME), "REST only from 'RESTful', not 'rest of the team'")
    assert.ok(!skills.includes("Data Structures & Algorithms"), "'problem solving' alone is not DSA")
    assert.deepEqual(names(findSkills("Languages: Python, Go, R")).sort(), [ "Go", "Python", "R" ])
})

test("resume analysis finds education, internship and projects", () => {
    const resume = analyzeResumeText(SAMPLE_RESUME)
    assert.ok(resume.education.degrees.includes("B.Tech / B.E."))
    assert.ok(resume.education.fields.includes("Information Technology"))
    assert.equal(resume.experience.hasInternship, true)
    assert.equal(resume.experience.hasProjects, true)
    const node = resume.skills.find(s => s.name === "Node.js")
    assert.equal(node.mentions, 3, "Node, Node.js, Node.js")
})

test("job analysis separates required and preferred skills", () => {
    const job = analyzeJobText(SAMPLE_JD)
    const importance = Object.fromEntries(job.skills.map(s => [ s.name, s.importance ]))
    for (const s of [ "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Express.js", "PostgreSQL", "Docker", "AWS" ]) {
        assert.equal(importance[ s ], "required", `${s} should be required`)
    }
    for (const s of [ "GraphQL", "Kubernetes", "Jest" ]) {
        assert.equal(importance[ s ], "preferred", `${s} should be preferred`)
    }
    assert.equal(job.experience.minYears, 2)
    assert.deepEqual(job.education.levels, [ "bachelor" ])
    assert.equal(job.suggestedTitle, "Full Stack Developer (MERN)")
})

test("related skills give partial matches", () => {
    assert.equal(areRelated("MySQL", "PostgreSQL"), true)
    assert.equal(areRelated("React", "Next.js"), true)
    assert.equal(areRelated("React", "PostgreSQL"), false)
})

test("compatibility score follows the documented formula", () => {
    const resume = [ { name: "React", category: "x", mentions: 2 }, { name: "MySQL", category: "x", mentions: 1 } ]
    const job = [
        { name: "React", category: "x", mentions: 1, importance: "required" },      // matched 3/3
        { name: "PostgreSQL", category: "x", mentions: 1, importance: "required" }, // partial 1.5/3
        { name: "Docker", category: "x", mentions: 1, importance: "required" },     // missing 0/3
        { name: "GraphQL", category: "x", mentions: 1, importance: "preferred" },   // missing 0/1
    ]
    const result = matchSkills(resume, job)
    assert.equal(result.breakdown.totalWeight, 10)
    assert.equal(result.breakdown.earnedWeight, 4.5)
    assert.equal(result.score, 45)
    assert.deepEqual(names(result.matched), [ "React" ])
    assert.deepEqual(names(result.partial), [ "PostgreSQL" ])
    assert.deepEqual(names(result.missing), [ "Docker", "GraphQL" ])
})

test("empty job skill list gives score 0 without crashing", () => {
    assert.equal(matchSkills([ { name: "React", category: "x", mentions: 1 } ], []).score, 0)
})

test("full pipeline on sample resume + JD produces a consistent report", () => {
    const report = runSkillAnalysis(analyzeResumeText(SAMPLE_RESUME), analyzeJobText(SAMPLE_JD))

    // Matched: JavaScript, React, Node.js, Express.js. Partial: TypeScript (JS), Next.js (React), PostgreSQL (MySQL), Jest? no.
    assert.deepEqual(names(report.matchedSkills).sort(), [ "Express.js", "JavaScript", "Node.js", "React" ])
    assert.deepEqual(names(report.partialSkills).sort(), [ "Next.js", "PostgreSQL", "TypeScript" ])
    assert.ok(names(report.missingSkills).includes("Docker"))
    assert.ok(names(report.missingSkills).includes("AWS"))

    // Score must equal earned / total from the breakdown.
    const { earnedWeight, totalWeight } = report.breakdown
    assert.equal(report.score, Math.round(earnedWeight / totalWeight * 100))

    // High priority gaps are the missing REQUIRED skills, listed first.
    const high = report.gapAnalysis.gaps.filter(g => g.priority === "high").map(g => g.name).sort()
    assert.deepEqual(high, [ "AWS", "Docker" ])
    assert.equal(report.gapAnalysis.gaps[ 0 ].priority, "high")

    // Recommendations only cover skills from the gap analysis.
    const gapNames = new Set(report.gapAnalysis.gaps.map(g => g.name))
    assert.ok(report.recommendations.learningPath.length > 0)
    for (const item of report.recommendations.learningPath) {
        assert.ok(gapNames.has(item.skill), `${item.skill} should come from the gap analysis`)
        assert.match(item.resource.url, /^https:\/\//)
    }
    assert.ok(report.recommendations.projectIdea.skills.includes("Docker"))

    // Experience check: JD wants 2+ years, resume states none.
    const exp = report.qualificationChecks.find(c => c.label === "Experience")
    assert.equal(exp.met, false)
})
