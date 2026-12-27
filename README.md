# SkillBridge
### An Intelligent Platform for Personalized Career and Job Preparation

SkillBridge compares a candidate's resume with a job description. It extracts technical skills from both, calculates a transparent compatibility score, identifies skill gaps, and recommends what to learn next.

Built on the MERN stack: **MongoDB + Express + React (Vite) + Node.js**.

---

## Features

| Module | What it does | How |
|---|---|---|
| Authentication | Register, login, logout, persistent sessions, protected routes | JWT in an httpOnly cookie, bcrypt password hashing, token blacklist on logout |
| Dashboard | Latest score, skills identified, matched/missing counts, history, recommended skills, profile | Computed from the user's real data (`GET /api/dashboard`) |
| Resume Analysis | PDF upload, text extraction, skills grouped by category, degree, field, experience signals | `pdf-parse` + rule-based extraction |
| Job Description Analysis | Paste a JD; skills split into **required** vs **preferred**; minimum experience and degree | Rule-based extraction + section detection |
| Skill Matching | Matched / partially matched / missing skills, with a compatibility % | Weighted formula (below) |
| Skill Gap Analysis | Strengths, prioritized gaps, skills needing improvement, priority areas, qualification check | Algorithmic |
| Recommendations | Learning path per gap (steps, time estimate, official resource), practice project, career guidance | Rule-based |
| AI Learning Plan *(optional)* | Week-by-week plan, project ideas, interview tips | **Google Gemini** |
| Interview Prep *(original feature)* | Likely technical/behavioral questions, prep plan, tailored resume PDF | **Google Gemini** |

### AI vs. algorithmic: what is what

- **Algorithmic (no AI):** skill extraction, normalization, matching, compatibility score, gap analysis and the basic recommendations. Same input always gives the same output. These parts are labelled **"Algorithmic"** in the UI.
- **AI (Google Gemini):** only the *AI Learning Plan* tab and the *Interview Prep* module. These are labelled **"AI-generated"** in the UI, and the app works without them.

---

## How the skill engine works

**1. Skill dictionary:** `Backend/src/data/skills.data.js` lists about 130 skills. Each skill has a canonical name, a category, its aliases (`reactjs`, `react.js` → **React**) and optional *families* of related skills.

**2. Extraction:** `Backend/src/services/skillExtractor.service.js`
- Every alias becomes a regular expression with word boundaries. This means `java` does not match inside `javascript`, and `sql` does not match inside `mysql`.
- Ambiguous short names (`C`, `R`, `Go`, `Excel`, `Express`) only count inside a skill list such as "C, C++, Java". This prevents false positives from phrases like "go to market" or "excel at teamwork".
- For job descriptions, headings such as *Requirements* / *Nice to have* and phrases such as "is a plus" or "familiarity with" decide whether a skill is **required** or **preferred**.

**3. Compatibility score:** `Backend/src/services/skillMatcher.service.js`

```
Weight:  required skill = 3 points, preferred skill = 1 point
Credit:  matched = 100%, partial (related skill known) = 50%, missing = 0%

score = (points earned / total points) × 100
```

Example: the JD requires React, Node.js and Docker (3 × 3 = 9 points) and prefers GraphQL (1 point). The resume has React and Node.js. Earned = 3 + 3 + 0 + 0 = 6 of 10 → **60%**.

A skill is **partial** when the candidate knows a skill from the same family. For example, MySQL counts for a PostgreSQL requirement, JavaScript for TypeScript, and React for Next.js. The report page shows this calculation step by step under "How is this calculated?".

**4. Gap priority:** required + missing → **High**; required + partial, or preferred + missing → **Medium**; preferred + partial → **Low**.

**5. Recommendations:** `Backend/src/services/recommendation.service.js` builds one learning card per gap, using a playbook for the skill's category. It adds a practice project that combines the top gaps with existing strengths, and gives guidance based on the score band (≥75 strong, 50–74 moderate, <50 low).

---

## Project structure

```
Backend/
  server.js                      entry point (checks env, connects DB, starts server)
  src/app.js                     express app, routes, error handler
  src/config/database.js         MongoDB connection
  src/data/skills.data.js        skill dictionary (taxonomy)
  src/models/                    user, resume, job, analysis, interviewReport, blacklist
  src/controllers/               auth, resume, job, analysis, dashboard, interview
  src/routes/                    one router per module
  src/middlewares/               auth (JWT), file upload (multer), validation (zod), errors
  src/services/                  skillExtractor, skillMatcher, recommendation, analysis, pdf, ai
  src/validators/schemas.js      request validation rules
  tests/skillEngine.test.js      unit tests for the skill engine
Frontend/
  src/main.jsx, App.jsx, app.routes.jsx
  src/styles/                    design system (base.css, layout.css)
  src/components/                AppLayout (sidebar), ui (ScoreRing, badges...), Toast, Icons
  src/lib/api.js                 axios instance + helpers
  src/features/auth              login, register, session
  src/features/dashboard         dashboard page
  src/features/resume            resume upload + extracted skills
  src/features/jobs              job description analysis
  src/features/analysis          new analysis, report, history
  src/features/interview         AI interview prep (original feature)
```

---

## Local setup

**Requirements:** Node.js 18+ (20 or 22 recommended), a MongoDB Atlas cluster (free tier is fine), and optionally a Google Gemini API key.

### 1. Backend

```bash
cd Backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Edit `Backend/.env`:

| Variable | Required | Notes |
|---|---|---|
| `MONGO_URI` | yes | Atlas → *Connect* → *Drivers*. In Atlas → *Network Access*, allow your IP address. |
| `JWT_SECRET` | yes | Any long random string: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `PORT` | no | Default `3000` |
| `CLIENT_URL` | no | Default `http://localhost:5173` (for CORS) |
| `GOOGLE_GENAI_API_KEY` | no | From https://aistudio.google.com/apikey. Enables the AI Learning Plan and Interview Prep. |
| `GEMINI_MODEL` | no | Default `gemini-3-flash-preview`. Change it if Google retires that model. |

```bash
npm run dev      # or: npm start
```

You should see `Connected to MongoDB` and `SkillBridge API running on http://localhost:3000`. Health check: http://localhost:3000/api/health

### 2. Frontend

```bash
cd Frontend
npm install
npm run dev
```

Open http://localhost:5173. If the backend runs elsewhere, create `Frontend/.env` containing `VITE_API_URL=http://your-backend-url`.

> **Note:** the *tailored resume PDF* button in Interview Prep uses Puppeteer, which downloads Chromium during `npm install`. If that download fails, everything else still works.

---

## Testing

### Automated tests (skill engine)

```bash
cd Backend
npm test
```

The tests use Node's built-in test runner, so no extra packages are needed. They check:
- name normalization
- word-boundary handling (Java vs JavaScript)
- false-positive protection for C/Go/Excel
- detection of required vs preferred skills
- partial matching
- that the score exactly follows the documented formula
- that recommendations only cover real gaps

### Manual end-to-end checklist

1. Register a new account → you land on the dashboard with the "Get started" steps.
2. Refresh the page → you stay logged in (persistent session).
3. **My Resumes** → upload a PDF resume → skills appear grouped by category. Also try a `.docx` file or a file larger than 5 MB → you get an error message.
4. **Job Descriptions** → click *Use sample* → *Analyze* → required and preferred skills are listed.
5. **New Analysis** → select both → *Analyze skills* → the report opens. Open *How is this calculated?* and check the arithmetic.
6. Check the *Gap Analysis* and *Recommendations* tabs. With a Gemini key, also try *AI Learning Plan* → *Generate*.
7. Go back to the **Dashboard** → the score, counts, history and recommended skills now show your data.
8. Log out → opening `/` redirects to `/login`.

### API endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | `{ username, email, password }` |
| POST | `/api/auth/login` | – | `{ email, password }` |
| POST | `/api/auth/logout` | – | Blacklists the token, clears the cookie |
| GET | `/api/auth/get-me` | ✓ | Current user |
| POST | `/api/resumes` | ✓ | multipart, field `resume` (PDF ≤ 5 MB) |
| GET | `/api/resumes`, `/api/resumes/:id` | ✓ | List / detail (with extracted text) |
| DELETE | `/api/resumes/:id` | ✓ | |
| POST | `/api/jobs` | ✓ | `{ title?, company?, text }` |
| GET / DELETE | `/api/jobs`, `/api/jobs/:id` | ✓ | |
| POST | `/api/analyses` | ✓ | `{ resumeId, jobId }` → full report |
| GET / DELETE | `/api/analyses`, `/api/analyses/:id` | ✓ | History / report |
| POST | `/api/analyses/:id/ai-plan` | ✓ | Gemini learning plan (503 if no API key) |
| GET | `/api/dashboard` | ✓ | Dashboard summary |
| POST/GET | `/api/interview/...` | ✓ | AI interview prep (original feature) |

All errors return JSON in the form `{ "message": "..." }` with an appropriate status code (400, 401, 404, 409, 422, 502, 503).

---

## Known limitations

- Skill detection only recognizes skills in the dictionary. To add a skill, add one line in `skills.data.js`.
- Scanned (image-only) PDFs are rejected, because there is no OCR.
- Experience in years is only detected when it is written out, e.g. "2 years of experience".
