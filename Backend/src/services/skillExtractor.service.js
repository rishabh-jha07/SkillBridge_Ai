/**
 * Skill extraction (rule-based NLP, NOT AI).
 *
 * How it works:
 *  1. The text is cleaned (bullets, smart quotes and extra spaces are normalized).
 *  2. Every alias in the skill dictionary (src/data/skills.data.js) is turned into a regular
 *     expression with "word boundaries", so "java" does not match inside "javascript" and
 *     "sql" does not match inside "mysql".
 *  3. Each match is mapped back to its canonical skill name, so "ReactJS", "React.js" and
 *     "react" all become "React".
 *  4. For job descriptions we also decide whether each skill is REQUIRED or PREFERRED by looking
 *     at the section heading it appears under ("Nice to have", "Preferred", ...) and at phrases
 *     in the same line ("... is a plus", "familiarity with ...").
 */

const { SKILLS } = require("../data/skills.data")

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// Characters that may NOT appear directly before/after an alias for it to count as a whole word.
const BEFORE = "(?<![a-z0-9+#.])"
const AFTER = "(?![a-z0-9+#]|\\.[a-z0-9])"

// Separators that can surround a short token inside a list: "C, C++", "Python / R", "(Go)"
const LIST_BEFORE = "(?:^|[,/|(•·:;&]|\\band\\b|\\bor\\b)[ \\t]*"
const LIST_AFTER = "(?=[ \\t]*(?:[,/|)•·;&]|\\band\\b|\\bor\\b|$))"

// Compile all regular expressions once, when the module is first loaded.
const COMPILED_SKILLS = SKILLS.map(skill => ({
    name: skill.name,
    category: skill.category,
    aliasRegexes: skill.aliases.map(alias => new RegExp(`${BEFORE}${escapeRegex(alias)}${AFTER}`, "g")),
    listRegexes: (skill.listTokens || []).map(token => new RegExp(`${LIST_BEFORE}(${escapeRegex(token)})${LIST_AFTER}`, "gm")),
}))

/**
 * Clean raw text from a PDF or a textarea.
 */
function normalizeText(text = "") {
    return String(text)
        .replace(/\r\n?/g, "\n")
        .replace(/[\u2022\u25CF\u25AA\u25E6\u2023\u2043\u27A2\u2713\u2714\uF0B7]/g, "•")
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, "\"")
        .replace(/[\u2013\u2014]/g, "-")
        .replace(/\u00A0/g, " ")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
}

/** Return the line number that contains character position `index`. */
function lineIndexOf(lineStarts, index) {
    let low = 0
    let high = lineStarts.length - 1
    while (low < high) {
        const mid = Math.ceil((low + high) / 2)
        if (lineStarts[ mid ] <= index) low = mid
        else high = mid - 1
    }
    return low
}

/**
 * Find every dictionary skill in a piece of text.
 * @returns {Array<{name, category, mentions, lines}>} sorted by number of mentions
 */
function findSkills(rawText) {
    const text = normalizeText(rawText)
    const lower = text.toLowerCase()

    const lineStarts = [ 0 ]
    for (let i = 0; i < text.length; i++) {
        if (text[ i ] === "\n") lineStarts.push(i + 1)
    }

    const found = []

    for (const skill of COMPILED_SKILLS) {
        const positions = new Set()

        for (const regex of skill.aliasRegexes) {
            regex.lastIndex = 0
            let match
            while ((match = regex.exec(lower)) !== null) positions.add(match.index)
        }

        // Short tokens such as "C", "R", "Go" are case-sensitive and only counted inside lists.
        for (const regex of skill.listRegexes) {
            regex.lastIndex = 0
            let match
            while ((match = regex.exec(text)) !== null) {
                positions.add(match.index + match[ 0 ].lastIndexOf(match[ 1 ]))
                if (match[ 0 ].length === 0) regex.lastIndex++
            }
        }

        if (positions.size > 0) {
            const lines = [ ...new Set([ ...positions ].map(pos => lineIndexOf(lineStarts, pos))) ]
            found.push({ name: skill.name, category: skill.category, mentions: positions.size, lines })
        }
    }

    return found.sort((a, b) => b.mentions - a.mentions || a.name.localeCompare(b.name))
}

/** Group a list of skills by category: { "Databases": ["MongoDB", ...], ... } */
function groupByCategory(skills) {
    return skills.reduce((groups, skill) => {
        (groups[ skill.category ] = groups[ skill.category ] || []).push(skill.name)
        return groups
    }, {})
}

// ── Experience and education ────────────────────────────────────────────────

const YEARS_REGEX = /(\d{1,2}(?:\.\d)?)\s*\+?\s*(?:-|to)?\s*(?:\d{1,2}\s*)?(?:years?|yrs?)\b(?:\s+of)?(?:\s+[a-z/-]+){0,3}?\s+(?:experience|exp\b)/gi
const EXPERIENCE_OF_REGEX = /experience\s+(?:of\s+)?(\d{1,2}(?:\.\d)?)\s*\+?\s*(?:years?|yrs?)/gi

function extractYearsOfExperience(text) {
    const values = []
    for (const regex of [ YEARS_REGEX, EXPERIENCE_OF_REGEX ]) {
        regex.lastIndex = 0
        let match
        while ((match = regex.exec(text)) !== null) {
            const years = parseFloat(match[ 1 ])
            if (years > 0 && years <= 40) values.push(years)
        }
    }
    return values
}

const DEGREES = [
    { label: "B.Tech / B.E.", level: "bachelor", regex: /\b(b\.?\s?tech|b\.e\.|bachelor of technology|bachelor of engineering)/i },
    { label: "B.Sc", level: "bachelor", regex: /\b(b\.?\s?sc|bachelor of science)\b/i },
    { label: "BCA", level: "bachelor", regex: /\b(bca|bachelor of computer applications?)\b/i },
    { label: "Bachelor's degree", level: "bachelor", regex: /\b(bachelor'?s|bachelors|undergraduate degree|graduate degree|ug degree)\b/i },
    { label: "M.Tech / M.E.", level: "master", regex: /\b(m\.?\s?tech|m\.e\.|master of technology|master of engineering)/i },
    { label: "M.Sc", level: "master", regex: /\b(m\.?\s?sc|master of science)\b/i },
    { label: "MCA", level: "master", regex: /\b(mca|master of computer applications?)\b/i },
    { label: "MBA", level: "master", regex: /\bmba\b/i },
    { label: "Master's degree", level: "master", regex: /\b(master'?s|masters|post ?graduate|pg degree)\b/i },
    { label: "Ph.D.", level: "doctorate", regex: /\b(ph\.?\s?d|doctorate)\b/i },
]

const FIELDS = [
    { label: "Computer Science", regex: /\b(computer science|cse|computer engineering)\b/i },
    { label: "Information Technology", regex: /\b(information technology|b\.?\s?tech\s*\(?it\)?)\b/i },
    { label: "Electronics", regex: /\b(electronics|ece|electrical)\b/i },
    { label: "Mathematics / Statistics", regex: /\b(mathematics|statistics|maths)\b/i },
    { label: "Data Science", regex: /\bdata science\b/i },
]

function extractEducation(text) {
    const degrees = DEGREES.filter(d => d.regex.test(text))
    // If a specific bachelor's degree was found, the generic "Bachelor's degree" label is redundant.
    const specific = degrees.filter(d => !d.label.endsWith("degree"))
    const result = degrees.filter(d => !d.label.endsWith("degree") || !specific.some(s => s.level === d.level))
    return {
        degrees: result.map(d => d.label),
        levels: [ ...new Set(result.map(d => d.level)) ],
        fields: FIELDS.filter(f => f.regex.test(text)).map(f => f.label),
    }
}

const SECTION_PATTERNS = {
    projects: /^\s*(academic\s+|personal\s+|key\s+)?projects?\b/im,
    experience: /^\s*(work\s+|professional\s+)?(experience|employment|work history)\b/im,
    internships: /\bintern(ship)?s?\b/i,
    certifications: /\b(certifications?|certificates?|certified)\b/i,
    achievements: /^\s*(achievements?|awards?|accomplishments?)\b/im,
}

// ── Public functions ─────────────────────────────────────────────────────────

/**
 * Analyze a resume's text.
 */
function analyzeResumeText(rawText) {
    const text = normalizeText(rawText)
    const skills = findSkills(text).map(({ name, category, mentions }) => ({ name, category, mentions }))
    const years = extractYearsOfExperience(text)

    const sections = Object.fromEntries(
        Object.entries(SECTION_PATTERNS).map(([ key, regex ]) => [ key, regex.test(text) ])
    )

    return {
        skills,
        skillsByCategory: groupByCategory(skills),
        experience: {
            years: years.length ? Math.max(...years) : null,
            hasInternship: sections.internships,
            hasProjects: sections.projects,
        },
        education: extractEducation(text),
        sections,
        wordCount: text.split(/\s+/).filter(Boolean).length,
    }
}

const PREFERRED_HEADING = /(preferred|nice[\s-]to[\s-]have|good[\s-]to[\s-]have|bonus|desirable|optional|added advantage|plus points?)/i
const REQUIRED_HEADING = /(requirements?|required|must[\s-]have|qualifications?|responsibilit|what you('|')ll|what we('|')re looking|looking for|skills|you have|eligibility|about you|tech stack|key skills)/i
const PREFERRED_INLINE = /(preferred|nice[\s-]to[\s-]have|good[\s-]to[\s-]have|\bis a plus\b|\bare a plus\b|\ba plus\b|\bbonus\b|familiarity with|exposure to|desirable|added advantage|optional|is an advantage)/i

/** A heading is a short line, usually ending with ":" and without a full stop. */
function isHeading(line) {
    const trimmed = line.replace(/^[•*\-#\s]+/, "").trim()
    if (!trimmed || trimmed.length > 70) return false
    return trimmed.endsWith(":") || (!/[.]$/.test(trimmed) && trimmed.split(/\s+/).length <= 6)
}

/**
 * Analyze a job description's text.
 * Each skill gets importance "required" or "preferred".
 */
function analyzeJobText(rawText) {
    const text = normalizeText(rawText)
    const lines = text.split("\n")

    // Step 1: decide the importance of every line based on its section and wording.
    let sectionMode = "required"
    const lineImportance = lines.map(line => {
        if (isHeading(line)) {
            if (PREFERRED_HEADING.test(line)) sectionMode = "preferred"
            else if (REQUIRED_HEADING.test(line)) sectionMode = "required"
        }
        return PREFERRED_INLINE.test(line) ? "preferred" : sectionMode
    })

    // Step 2: a skill is "required" if ANY of its mentions is in a required line.
    const skills = findSkills(text).map(skill => ({
        name: skill.name,
        category: skill.category,
        mentions: skill.mentions,
        importance: skill.lines.some(i => lineImportance[ i ] === "required") ? "required" : "preferred",
    }))

    // Required first, then by number of mentions.
    skills.sort((a, b) =>
        (a.importance === b.importance ? 0 : a.importance === "required" ? -1 : 1) || b.mentions - a.mentions
    )

    const years = extractYearsOfExperience(text)
    const firstLine = lines.find(l => l.trim())?.trim() || ""

    return {
        skills,
        skillsByCategory: groupByCategory(skills),
        requiredCount: skills.filter(s => s.importance === "required").length,
        preferredCount: skills.filter(s => s.importance === "preferred").length,
        experience: { minYears: years.length ? Math.min(...years) : null },
        education: extractEducation(text),
        suggestedTitle: firstLine.length <= 80 ? firstLine.replace(/[:\-|]+$/, "").trim() : "",
        wordCount: text.split(/\s+/).filter(Boolean).length,
    }
}

module.exports = { normalizeText, findSkills, analyzeResumeText, analyzeJobText, groupByCategory }
