const { z } = require("zod")

const registerSchema = z.object({
    username: z.string({ required_error: "Username is required." }).trim()
        .min(3, "Username must be at least 3 characters.")
        .max(30, "Username must be at most 30 characters.")
        .regex(/^[a-zA-Z0-9_.]+$/, "Username can only contain letters, numbers, '_' and '.'."),
    email: z.string({ required_error: "Email is required." }).trim().toLowerCase().email("Please enter a valid email address."),
    password: z.string({ required_error: "Password is required." })
        .min(6, "Password must be at least 6 characters.")
        .max(100, "Password is too long."),
})

const loginSchema = z.object({
    email: z.string({ required_error: "Email is required." }).trim().toLowerCase().email("Please enter a valid email address."),
    password: z.string({ required_error: "Password is required." }).min(1, "Password is required."),
})

const jobSchema = z.object({
    title: z.string().trim().max(120, "Title is too long.").optional().default(""),
    company: z.string().trim().max(120, "Company name is too long.").optional().default(""),
    text: z.string({ required_error: "Job description is required." }).trim()
        .min(50, "Job description is too short. Paste the full description (at least 50 characters).")
        .max(20000, "Job description is too long (max 20,000 characters)."),
})

const objectId = (label) => z.string({ required_error: `${label} is required.` }).regex(/^[a-f\d]{24}$/i, `Invalid ${label}.`)

const analysisSchema = z.object({
    resumeId: objectId("resume"),
    jobId: objectId("job description"),
})

module.exports = { registerSchema, loginSchema, jobSchema, analysisSchema }
