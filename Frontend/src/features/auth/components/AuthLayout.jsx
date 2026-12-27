import Icon from "../../../components/Icons"

const POINTS = [
    "Extract technical skills from your PDF resume",
    "Compare them with any job description, required vs. preferred",
    "See a transparent compatibility score and your exact skill gaps",
    "Get a personalized learning path to close those gaps",
]

/** Two-column layout shared by the Login and Register pages. */
const AuthLayout = ({ children }) => (
    <div className="auth-page">
        <aside className="auth-aside">
            <div className="brand">
                <span className="brand-mark"><Icon name="logo" size={20} /></span>
                <div>
                    <div className="brand-name">SkillBridge</div>
                    <div className="brand-tag">Career & Job Preparation</div>
                </div>
            </div>
            <div>
                <h2>Know exactly what stands between you and the job.</h2>
                <p>SkillBridge analyses your resume against real job requirements and shows you what to learn next.</p>
                <ul className="auth-points">
                    {POINTS.map(p => (
                        <li key={p}><Icon name="check" size={18} />{p}</li>
                    ))}
                </ul>
            </div>
            <footer>SkillBridge: An Intelligent Platform for Personalized Career and Job Preparation</footer>
        </aside>
        <main className="auth-main">
            <div className="auth-card">{children}</div>
        </main>
    </div>
)

export default AuthLayout
