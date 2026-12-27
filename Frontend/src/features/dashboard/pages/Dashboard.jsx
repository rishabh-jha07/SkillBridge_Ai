import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"
import { getDashboard } from "../../analysis/services/analysis.api"
import { useAuth } from "../../auth/hooks/useAuth"
import { getErrorMessage, formatDate, scoreLabel } from "../../../lib/api"
import { LoadingBlock, PageHeader, ScoreRing, EmptyState, PriorityBadge } from "../../../components/ui"
import Icon from "../../../components/Icons"

const greeting = () => {
    const h = new Date().getHours()
    return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
}

/** Three-step guide shown until the user has run their first analysis. */
const GettingStarted = ({ counts }) => {
    const steps = [
        { done: counts.resumes > 0, title: "Upload your resume", text: "PDF; skills are extracted automatically.", to: "/resumes", cta: "Upload resume" },
        { done: counts.jobs > 0, title: "Add a job description", text: "Paste the posting of a role you want.", to: "/jobs", cta: "Add job" },
        { done: counts.analyses > 0, title: "Run a skill analysis", text: "See matched skills, gaps and what to learn.", to: "/analyze", cta: "Analyze" },
    ]
    return (
        <div className="card">
            <div className="card-header">
                <div>
                    <h2>Get started in three steps</h2>
                    <p>Your dashboard fills in with real results once you complete them.</p>
                </div>
            </div>
            <div className="grid-3">
                {steps.map((s, i) => (
                    <div key={s.title} className="stack-sm" style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: s.done ? "var(--success-soft)" : "var(--surface)" }}>
                        <span className={`badge ${s.done ? "badge-success" : ""}`}>{s.done ? "Done" : `Step ${i + 1}`}</span>
                        <h3>{s.title}</h3>
                        <p className="muted small">{s.text}</p>
                        {!s.done && <Link to={s.to} className="btn btn-secondary btn-sm" style={{ alignSelf: "flex-start" }}>{s.cta}</Link>}
                    </div>
                ))}
            </div>
        </div>
    )
}

const Dashboard = () => {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [ data, setData ] = useState(null)
    const [ error, setError ] = useState("")

    useEffect(() => {
        getDashboard().then(setData).catch(err => setError(getErrorMessage(err)))
    }, [])

    if (error) return <div className="card"><EmptyState icon="alert" title="Could not load your dashboard" text={error} /></div>
    if (!data) return <LoadingBlock text="Loading your dashboard..." />

    const { counts, latestResume, latestAnalysis, recentAnalyses, averageScore, recommendedSkills } = data

    return (
        <div className="stack" style={{ gap: "1.25rem" }}>
            <PageHeader
                title={`${greeting()}, ${user?.username}`}
                subtitle="Here's an overview of your career preparation based on your resumes and analyses."
                actions={<>
                    <Link to="/resumes" className="btn btn-secondary"><Icon name="upload" size={16} />Upload resume</Link>
                    <Link to="/analyze" className="btn btn-primary"><Icon name="analyze" size={16} />New analysis</Link>
                </>}
            />

            {counts.analyses === 0 && <GettingStarted counts={counts} />}

            {/* Stat cards */}
            <div className="grid-4">
                <div className="card stat">
                    <span className="stat-label">Latest compatibility</span>
                    <span className="stat-value">{latestAnalysis ? `${latestAnalysis.score}%` : "–"}</span>
                    <span className="stat-sub">{latestAnalysis ? `${scoreLabel(latestAnalysis.score)} · ${latestAnalysis.jobTitle}` : "No analysis yet"}</span>
                </div>
                <div className="card stat">
                    <span className="stat-label">Skills identified</span>
                    <span className="stat-value">{latestResume ? latestResume.skillsCount : "–"}</span>
                    <span className="stat-sub">{latestResume ? `From ${latestResume.fileName}` : "Upload a resume"}</span>
                </div>
                <div className="card stat">
                    <span className="stat-label">Matched / missing skills</span>
                    <span className="stat-value">
                        {latestAnalysis ? <><span style={{ color: "var(--success)" }}>{latestAnalysis.matched}</span><span className="muted"> / </span><span style={{ color: "var(--danger)" }}>{latestAnalysis.missing}</span></> : "–"}
                    </span>
                    <span className="stat-sub">{latestAnalysis ? `${latestAnalysis.partial} partially matched` : "In your latest analysis"}</span>
                </div>
                <div className="card stat">
                    <span className="stat-label">Analyses run</span>
                    <span className="stat-value">{counts.analyses}</span>
                    <span className="stat-sub">{averageScore !== null ? `Average score ${averageScore}%` : `${counts.resumes} resumes · ${counts.jobs} jobs`}</span>
                </div>
            </div>

            <div className="grid-2">
                {/* Latest analysis */}
                <div className="card">
                    <div className="card-header">
                        <div>
                            <h2>Latest analysis</h2>
                            <p>{latestAnalysis ? `${formatDate(latestAnalysis.createdAt)}` : "Your most recent resume vs. job comparison"}</p>
                        </div>
                        {latestAnalysis && <Link to={`/analyses/${latestAnalysis._id}`} className="btn btn-secondary btn-sm">View report</Link>}
                    </div>
                    {latestAnalysis ? (
                        <div className="row" style={{ alignItems: "flex-start", gap: "1.25rem" }}>
                            <ScoreRing score={latestAnalysis.score} size={110} />
                            <div className="stack-sm" style={{ flex: 1, minWidth: 200 }}>
                                <h3>{latestAnalysis.jobTitle}{latestAnalysis.company && <span className="muted"> · {latestAnalysis.company}</span>}</h3>
                                <p className="small muted">{scoreLabel(latestAnalysis.score)}</p>
                                <span className="stat-label" style={{ marginTop: "0.5rem" }}>Top skill gaps</span>
                                {latestAnalysis.topGaps.length ? (
                                    <div className="chips">
                                        {latestAnalysis.topGaps.map(g => (
                                            <span key={g.name} className="chip">{g.name} <PriorityBadge priority={g.priority} /></span>
                                        ))}
                                    </div>
                                ) : <p className="small muted">No gaps: you match every skill in this job description.</p>}
                            </div>
                        </div>
                    ) : (
                        <EmptyState icon="analyze" title="No analyses yet" text="Compare your resume with a job description to see your compatibility score." action={<Link to="/analyze" className="btn btn-primary btn-sm">Run your first analysis</Link>} />
                    )}
                </div>

                {/* Recommended skills */}
                <div className="card">
                    <div className="card-header">
                        <div>
                            <h2>Recommended skills to learn</h2>
                            <p>Skills missing most often across all your analyses</p>
                        </div>
                    </div>
                    {recommendedSkills.length ? (
                        <div className="stack-sm">
                            {recommendedSkills.map(s => (
                                <div key={s.name} className="row-between" style={{ padding: "0.45rem 0", borderBottom: "1px solid var(--border)" }}>
                                    <strong style={{ fontWeight: 600 }}>{s.name}</strong>
                                    <span className="small muted">
                                        missing in {s.count} {s.count === 1 ? "analysis" : "analyses"}
                                        {s.required > 0 && <> · <span style={{ color: "var(--danger)" }}>required in {s.required}</span></>}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState icon="book" title="Nothing to recommend yet" text="Recommendations appear after your first analysis." />
                    )}
                </div>
            </div>

            <div className="grid-2">
                {/* Recent analyses */}
                <div className="card">
                    <div className="card-header">
                        <h2>Recent analysis history</h2>
                        {recentAnalyses.length > 0 && <Link to="/analyses" className="small">View all</Link>}
                    </div>
                    {recentAnalyses.length ? (
                        <div className="table-wrap">
                            <table className="table">
                                <thead><tr><th>Job</th><th>Score</th><th>Date</th></tr></thead>
                                <tbody>
                                    {recentAnalyses.map(a => (
                                        <tr key={a._id} className="clickable" onClick={() => navigate(`/analyses/${a._id}`)}>
                                            <td><strong style={{ fontWeight: 600 }}>{a.jobTitle}</strong>{a.company && <div className="small muted">{a.company}</div>}</td>
                                            <td><strong>{a.score}%</strong></td>
                                            <td className="muted nowrap">{formatDate(a.createdAt)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <p className="muted small">Your analyses will be listed here.</p>}
                </div>

                {/* Profile */}
                <div className="card">
                    <div className="card-header"><h2>Your profile</h2></div>
                    <dl className="kv">
                        <dt>Username</dt><dd>{data.user?.username}</dd>
                        <dt>Email</dt><dd>{data.user?.email}</dd>
                        <dt>Member since</dt><dd>{formatDate(data.user?.memberSince)}</dd>
                        <dt>Latest resume</dt><dd>{latestResume ? latestResume.fileName : <Link to="/resumes">Upload a resume</Link>}</dd>
                        {latestResume?.education?.degrees?.length > 0 && <><dt>Education</dt><dd>{latestResume.education.degrees.join(", ")}{latestResume.education.fields.length ? ` · ${latestResume.education.fields.join(", ")}` : ""}</dd></>}
                    </dl>
                    {latestResume?.topSkills?.length > 0 && (
                        <>
                            <div className="divider" />
                            <span className="stat-label">Your top skills</span>
                            <div className="chips" style={{ marginTop: "0.5rem" }}>
                                {latestResume.topSkills.map(s => <span key={s} className="chip">{s}</span>)}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Dashboard
