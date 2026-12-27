/**
 * AI features (Google Gemini). These are the ONLY AI-powered parts of SkillBridge:
 *   1. generateLearningPlan  – week-by-week plan built from an existing skill gap analysis
 *   2. generateInterviewReport – interview questions + prep plan (original project feature)
 *   3. generateResumePdf     – tailored resume PDF (original project feature)
 *
 * Skill extraction, matching, scoring, gap analysis and the basic recommendations are
 * algorithmic and do NOT call any AI service (see skillExtractor/skillMatcher/recommendation services).
 */
const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const AppError = require("../utils/AppError")

const MODEL = process.env.GEMINI_MODEL || "gemini-3-flash-preview"

let aiClient = null

function isAiConfigured() {
    return Boolean(process.env.GOOGLE_GENAI_API_KEY)
}

/**
 * The client is created on first use (not when the server starts), so the app still
 * runs without an API key. Only the AI features are unavailable in that case.
 */
function getClient() {
    if (!isAiConfigured()) {
        throw new AppError("AI features are not configured. Add GOOGLE_GENAI_API_KEY to Backend/.env and restart the server.", 503)
    }
    if (!aiClient) aiClient = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY })
    return aiClient
}

/** Call Gemini and parse the JSON response; converts API failures into friendly errors. */
async function generateJson(prompt, schema) {
    const ai = getClient()
    let response
    try {
        response = await ai.models.generateContent({
            model: MODEL,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: zodToJsonSchema(schema),
            }
        })
    } catch (err) {
        console.error("Gemini API error:", err.message)
        throw new AppError("The AI service is unavailable right now. Please try again in a minute.", 502)
    }

    try {
        return schema.parse(JSON.parse(response.text))
    } catch (err) {
        throw new AppError("The AI service returned an unexpected response. Please try again.", 502)
    }
}


// ── 1. AI learning plan (SkillBridge) ───────────────────────────────────────

const learningPlanSchema = z.object({
    summary: z.string().describe("2-3 sentence personalized summary of the candidate's readiness for this role"),
    weeklyPlan: z.array(z.object({
        week: z.number().describe("Week number starting from 1"),
        focus: z.string().describe("Main skill or theme for this week"),
        tasks: z.array(z.string()).describe("3-5 concrete tasks for the week"),
    })).describe("A week-by-week learning plan of 4 to 8 weeks covering the most important gaps first"),
    projectIdeas: z.array(z.object({
        title: z.string(),
        description: z.string(),
        skills: z.array(z.string()),
    })).describe("2-3 portfolio project ideas that practise the missing skills"),
    interviewTips: z.array(z.string()).describe("3-5 interview preparation tips specific to this role and gap analysis"),
})

async function generateLearningPlan({ jobTitle, score, matched, partial, missing, qualificationChecks }) {
    const prompt = `You are a career mentor for engineering students in India.
A candidate's resume was compared with a job description by an algorithm. Use ONLY the facts below.
Do not invent skills the candidate has. Prioritize required skills over preferred ones.

Job title: ${jobTitle}
Compatibility score: ${score}%
Skills the candidate already has (matched): ${matched.join(", ") || "none"}
Partially matched (candidate knows a related skill): ${partial.map(p => `${p.name} (knows ${p.relatedSkills.join(", ")})`).join("; ") || "none"}
Missing required skills: ${missing.filter(m => m.importance === "required").map(m => m.name).join(", ") || "none"}
Missing preferred skills: ${missing.filter(m => m.importance === "preferred").map(m => m.name).join(", ") || "none"}
Qualification checks: ${qualificationChecks.map(q => `${q.label}: needs ${q.required}, has ${q.found}`).join("; ") || "none"}

Create a realistic learning plan for a student studying about 10-12 hours per week.`

    return generateJson(prompt, learningPlanSchema)
}


// ── 2. Interview report (original feature) ──────────────────────────────────

const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The behavioral question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {

    const prompt = `Generate an interview report for a candidate with the following details:
                        Resume: ${resume || "Not provided"}
                        Self Description: ${selfDescription || "Not provided"}
                        Job Description: ${jobDescription}
`

    return generateJson(prompt, interviewReportSchema)
}


// ── 3. Tailored resume PDF (original feature) ───────────────────────────────

async function generatePdfFromHtml(htmlContent) {
    // Loaded lazily: puppeteer is large and only needed for this one feature.
    const puppeteer = require("puppeteer")
    const browser = await puppeteer.launch()
    try {
        const page = await browser.newPage();
        await page.setContent(htmlContent, { waitUntil: "networkidle0" })

        return await page.pdf({
            format: "A4", margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }
        })
    } finally {
        await browser.close()
    }
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer")
    })

    const prompt = `Generate resume for a candidate with the following details:
                        Resume: ${resume || "Not provided"}
                        Self Description: ${selfDescription || "Not provided"}
                        Job Description: ${jobDescription}

                        the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
                        Do not invent experience, degrees or skills that are not in the provided details.
                    `

    const jsonContent = await generateJson(prompt, resumePdfSchema)

    return generatePdfFromHtml(jsonContent.html)

}

module.exports = { isAiConfigured, generateLearningPlan, generateInterviewReport, generateResumePdf }
