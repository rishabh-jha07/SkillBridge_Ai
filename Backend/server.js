require("dotenv").config()
const app = require("./src/app")
const connectToDB = require("./src/config/database")

const PORT = process.env.PORT || 3000

// Fail fast with a clear message if required configuration is missing.
const REQUIRED_ENV = [ "MONGO_URI", "JWT_SECRET" ]
const missing = REQUIRED_ENV.filter(key => !process.env[ key ])
if (missing.length) {
    console.error(`Missing required environment variables: ${missing.join(", ")}`)
    console.error("Copy Backend/.env.example to Backend/.env and fill in the values.")
    process.exit(1)
}

if (!process.env.GOOGLE_GENAI_API_KEY) {
    console.warn("GOOGLE_GENAI_API_KEY is not set: AI features (learning plan, interview prep) are disabled. Skill analysis still works.")
}

async function start() {
    await connectToDB()
    app.listen(PORT, () => {
        console.log(`SkillBridge API running on http://localhost:${PORT}`)
    })
}

start()
