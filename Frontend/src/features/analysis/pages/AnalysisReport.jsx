import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { getAnalysis, deleteAnalysis, generateAiPlan } from "../services/analysis.api"
import { getErrorMessage, formatDate, scoreLabel } from "../../../lib/api"
import { useToast } from "../../../components/Toast"
import { LoadingBlock, ScoreRing, EmptyState, Spinner, SourceBadge, PriorityBadge } from "../../../components/ui"
import Icon from "../../../components/Icons"

const TABS = [
    { id: "match", label: "Skill Match" },
    { id: "gaps", label: "Gap Analysis" },
    { id: "recommendations", label: "Recommendations" },
    { id: "ai", label: "AI Learning Plan" },
]

// ── Score + explanation ─────────────────────────────────────────────────────
const ScoreCard = ({ analysis }) => {
    const [ open, setOpen ] = useState(false)
    const { breakdown } = analysis
    const row = (label, data, weight) => (
        <tr>
            <td>{label}</td>
            <td>{data.total}</td>
            <td>{data.matched}</td>
            <td>{data.partial}</td>
            <td>{data.missing}</td>
            <td>{weight} pts each</td>
        </tr>
    )
    return (
        <div className="card">
            <div className="row" style={{ gap: "1.5rem", alignItems: "center" }}>
                <ScoreRing score={analysis.score} size={130} stroke={11} />
                <div className="stack-sm" style={{ flex: 1, minWidth: 240 }}>
                    <div className="row"><span className="stat-label">Compatibility score</span><SourceBadge /></div>
                    <h2 style={{ fontSize: "1.4rem" }}>{scoreLabel(analysis.score)}</h2>
                    <p className="muted small">{breakdown.explanation[ 1 ]}</p>
                    <div className="row" style={{ gap: "0.5rem" }}>
                        <span className="chip chip-matched">{analysis.matchedSkills.length} matched</span>
                        <span className="chip chip-partial">{analysis.partialSkills.length} partial</span>
                        <span className="chip chip-missing">{analysis.missingSkills.length} missing</span>
                    </div>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => setOpen(o => !o)} aria-expanded={open}>
                    <Icon name="info" size={15} />{open ? "Hide calculation" : "How is this calculated?"}
                </button>
            </div>
            {open && (
                <div className="stack" style={{ marginTop: "1.25rem" }}>
                    <div className="divider" style={{ margin: 0 }} />
                    <ul className="bullets">{breakdown.explanation.map(line => <li key={line}>{line}</li>)}</ul>
                    <div className="table-wrap">
                        <table className="table">
                            <thead><tr><th>Skill type</th><th>Total</th><th>Matched (100%)</th><th>Partial (50%)</th><th>Missing (0%)</th><th>Weight</th></tr></thead>
                            <tbody>
                                {row("Required", breakdown.required, breakdown.weights.required)}
                                {row("Preferred", breakdown.preferred, breakdown.weights.preferred)}
                            </tbody>
                        </table>
                    </div>
                    <div className="notice">
                        <Icon name="info" />
                        <span><strong>Formula:</strong> score = points earned ÷ total points × 100. A skill is <em>partial</em> when you know a closely related technology (e.g. MySQL for a PostgreSQL requirement). Skills are recognised using SkillBridge's skill dictionary; no AI is used for the score.</span>
                    </div>
                </div>
            )}
        </div>
    )
}

// ── Tab 1: Skill match ──────────────────────────────────────────────────────
const SkillColumn = ({ title, skills, variant, empty, renderExtra }) => (
    <div className="card stack-sm">
        <div className="row-between"><h3>{title}</h3><span className="badge">{skills.length}</span></div>
        {skills.length ? (
            <div className="chips">
                {skills.map(s => (
                    <span key={s.name} className={`chip ${variant} ${s.importance === "preferred" ? "chip-preferred" : ""}`} title={`${s.importance} · ${s.category}`}>
                        {s.name}{renderExtra?.(s)}
                    </span>
                ))}
            </div>
        ) : <p className="small muted">{empty}</p>}
    </div>
)

const MatchTab = ({ analysis }) => {
    const all = [
        ...analysis.matchedSkills.map(s => ({ ...s, status: "matched" })),
        ...analysis.partialSkills.map(s => ({ ...s, status: "partial" })),
        ...analysis.missingSkills.map(s => ({ ...s, status: "missing" })),
    ]
    return (
        <div className="stack">
            <div className="grid-3">
                <SkillColumn title="Matched skills" skills={analysis.matchedSkills} variant="chip-matched" empty="None of the job's skills were found in your resume." />
                <SkillColumn title="Partially matched" skills={analysis.partialSkills} variant="chip-partial" empty="No partial matches."
                    renderExtra={(s) => <small>via {s.relatedSkills.join(", ")}</small>} />
                <SkillColumn title="Missing skills" skills={analysis.missingSkills} variant="chip-missing" empty="Nothing missing: great!" />
            </div>
            <p className="small muted">Dashed outline = preferred (nice-to-have) skill. Solid = required skill.</p>

            <div className="card">
                <div className="card-header">
                    <div><h2>Skill-by-skill comparison</h2><p>How each skill from the job description contributes to your score</p></div>
                    <SourceBadge />
                </div>
                <div className="table-wrap">
                    <table className="table">
                        <thead><tr><th>Skill</th><th>Category</th><th>Importance</th><th>Status</th><th>Points</th></tr></thead>
                        <tbody>
                            {all.map(s => (
                                <tr key={s.name}>
                                    <td><strong style={{ fontWeight: 600 }}>{s.name}</strong>{s.status === "partial" && <div className="small muted">related: {s.relatedSkills.join(", ")}</div>}</td>
                                    <td className="muted small">{s.category}</td>
                                    <td><span className={`badge ${s.importance === "required" ? "badge-low" : ""}`}>{s.importance}</span></td>
                                    <td><span className={`chip chip-${s.status}`}>{s.status}</span></td>
                                    <td className="nowrap">{s.earned} / {s.weight}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {analysis.additionalSkills.length > 0 && (
                <div className="card stack-sm">
                    <h3>Other skills on your resume</h3>
                    <p className="small muted">Not requested by this job, but still valuable.</p>
                    <div className="chips">{analysis.additionalSkills.map(s => <span key={s} className="chip">{s}</span>)}</div>
                </div>
            )}
        </div>
    )
}

// ── Tab 2: Gap analysis ─────────────────────────────────────────────────────
const GapsTab = ({ analysis }) => {
    const { strengths, gaps, needsImprovement, priorityAreas } = analysis.gapAnalysis
    const maxLost = Math.max(1, ...priorityAreas.map(a => a.pointsLost))
    return (
        <div className="stack">
            <div className="grid-2" style={{ alignItems: "start" }}>
                <div className="card stack-sm">
                    <div className="row-between"><h2>Priority skill gaps</h2><SourceBadge /></div>
                    <p className="small muted">High = required & missing · Medium = required but related skill known, or preferred & missing · Low = preferred, related skill known</p>
                    {gaps.length ? (
                        <div className="stack-sm" style={{ marginTop: "0.5rem" }}>
                            {gaps.map(g => (
                                <div key={g.name} className="row-between" style={{ padding: "0.55rem 0", borderBottom: "1px solid var(--border)" }}>
                                    <div>
                                        <strong style={{ fontWeight: 600 }}>{g.name}</strong>
                                        <div className="small muted">{g.category} · {g.importance}{g.status === "partial" ? ` · you know ${g.relatedSkills.join(", ")}` : ""}</div>
                                    </div>
                                    <PriorityBadge priority={g.priority} />
                                </div>
                            ))}
                        </div>
                    ) : <EmptyState icon="check" title="No skill gaps" text="Your resume covers every skill this job description asks for." />}
                </div>

                <div className="stack">
                    <div className="card stack-sm">
                        <h2>Existing strengths</h2>
                        {strengths.length ? (
                            <div className="chips">
                                {strengths.map(s => (
                                    <span key={s.name} className="chip chip-matched" title={s.evidence === "strong" ? "Mentioned several times in your resume" : "Mentioned once"}>
                                        {s.name}{s.evidence === "strong" && <Icon name="check" size={13} />}
                                    </span>
                                ))}
                            </div>
                        ) : <p className="small muted">No matching skills yet.</p>}
                        <p className="small muted">✓ = mentioned several times (strong evidence).</p>
                    </div>

                    <div className="card stack-sm">
                        <h2>Skills requiring improvement</h2>
                        {needsImprovement.length ? (
                            <ul className="bullets">{needsImprovement.map(n => <li key={n.name}><strong style={{ color: "var(--text)" }}>{n.name}:</strong> {n.reason}</li>)}</ul>
                        ) : <p className="small muted">Nothing flagged.</p>}
                    </div>
                </div>
            </div>

            <div className="grid-2" style={{ alignItems: "start" }}>
                <div className="card stack-sm">
                    <h2>Priority areas for learning</h2>
                    <p className="small muted">Skill categories ranked by score points lost</p>
                    {priorityAreas.length ? priorityAreas.map(area => (
                        <div key={area.category} className="stack-sm" style={{ gap: "0.3rem", marginTop: "0.4rem" }}>
                            <div className="row-between"><strong style={{ fontWeight: 600 }}>{area.category}</strong><span className="small muted">{area.pointsLost} {area.pointsLost === 1 ? "pt" : "pts"}</span></div>
                            <div className="bar"><div style={{ width: `${(area.pointsLost / maxLost) * 100}%` }} /></div>
                            <span className="small muted">{area.skills.join(", ")}</span>
                        </div>
                    )) : <p className="small muted">No gaps.</p>}
                </div>

                <div className="card stack-sm">
                    <h2>Qualification check</h2>
                    <p className="small muted">Informational only; not part of the score</p>
                    {analysis.qualificationChecks.length ? analysis.qualificationChecks.map(q => (
                        <div key={q.label} className="row-between" style={{ padding: "0.55rem 0", borderBottom: "1px solid var(--border)" }}>
                            <div>
                                <strong style={{ fontWeight: 600 }}>{q.label}</strong>
                                <div className="small muted">Job: {q.required} · You: {q.found}</div>
                            </div>
                            <span className={`badge ${q.met ? "badge-success" : "badge-medium"}`}>{q.met ? "Met" : "Check"}</span>
                        </div>
                    )) : <p className="small muted">The job description does not state experience or degree requirements.</p>}
                </div>
            </div>
        </div>
    )
}

// ── Tab 3: Recommendations ──────────────────────────────────────────────────
const RecommendationsTab = ({ analysis }) => {
    const { learningPath, projectIdea, practiceAreas, careerGuidance } = analysis.recommendations
    return (
        <div className="stack">
            <div className="notice"><Icon name="info" /><span>These recommendations are generated by SkillBridge's rule-based engine directly from your skill gaps. For a week-by-week plan written by AI, open the <strong>AI Learning Plan</strong> tab.</span></div>

            <div className="card stack-sm">
                <div className="row-between"><h2>Career guidance</h2><SourceBadge /></div>
                <ul className="bullets">{careerGuidance.map(g => <li key={g}>{g}</li>)}</ul>
            </div>

            <div>
                <div className="row-between" style={{ marginBottom: "0.75rem" }}>
                    <h2>Your learning path</h2>
                    <span className="small muted">Ordered by priority</span>
                </div>
                {learningPath.length ? (
                    <div className="grid-2">
                        {learningPath.map((item, i) => (
                            <div key={item.skill} className="card stack-sm">
                                <div className="row-between">
                                    <h3>{i + 1}. {item.skill}</h3>
                                    <PriorityBadge priority={item.priority} />
                                </div>
                                <p className="small muted">{item.category} · about {item.estimatedWeeks} week{item.estimatedWeeks > 1 ? "s" : ""}</p>
                                <p className="small">{item.reason}</p>
                                <ol className="bullets small">{item.steps.map(step => <li key={step}>{step}</li>)}</ol>
                                <a href={item.resource.url} target="_blank" rel="noreferrer" className="small row" style={{ gap: "0.35rem", marginTop: "auto" }}>
                                    <Icon name="book" size={14} />{item.resource.label}<Icon name="external" size={12} />
                                </a>
                            </div>
                        ))}
                    </div>
                ) : <div className="card"><EmptyState icon="check" title="No learning needed for this role" text="You already match every skill in the job description." /></div>}
            </div>

            <div className="grid-2" style={{ alignItems: "start" }}>
                {projectIdea && (
                    <div className="card stack-sm">
                        <span className="stat-label">Suggested practice project</span>
                        <h2>{projectIdea.title}</h2>
                        <p className="small">{projectIdea.description}</p>
                        <div className="chips">{projectIdea.skills.map(s => <span key={s} className="chip">{s}</span>)}</div>
                    </div>
                )}
                {practiceAreas.length > 0 && (
                    <div className="card stack-sm">
                        <span className="stat-label">Suggested practice areas</span>
                        <ul className="bullets">{practiceAreas.map(p => <li key={p}>{p}</li>)}</ul>
                    </div>
                )}
            </div>
        </div>
    )
}

// ── Tab 4: AI plan (optional, Gemini) ───────────────────────────────────────
const AiPlanTab = ({ analysis, aiAvailable, onGenerated }) => {
    const toast = useToast()
    const [ loading, setLoading ] = useState(false)
    const plan = analysis.aiPlan

    const generate = async () => {
        setLoading(true)
        try {
            const data = await generateAiPlan(analysis._id)
            onGenerated(data)
            toast.success(data.message)
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    const button = (
        <button className="btn btn-ai" onClick={generate} disabled={loading || !aiAvailable}>
            {loading ? <><Spinner /> Generating (up to 30s)...</> : <><Icon name="sparkles" size={16} />{plan ? "Regenerate plan" : "Generate AI learning plan"}</>}
        </button>
    )

    return (
        <div className="stack">
            <div className="notice ai">
                <Icon name="sparkles" />
                <span>This plan is written by <strong>Google Gemini (AI)</strong>. It only receives the skill-gap results computed above, not your resume text, and is asked not to invent skills you don't have. Treat it as guidance and verify resources yourself.</span>
            </div>

            {!aiAvailable && (
                <div className="notice warning"><Icon name="alert" /><span>AI is not configured on the server. Add <code>GOOGLE_GENAI_API_KEY</code> to <code>Backend/.env</code> and restart the backend to enable this feature.</span></div>
            )}

            {!plan ? (
                <div className="card"><EmptyState icon="sparkles" title="No AI plan yet" text="Generate a personalized week-by-week plan, project ideas and interview tips based on this analysis." action={button} /></div>
            ) : (
                <>
                    <div className="card stack-sm">
                        <div className="row-between">
                            <div className="row"><h2>Summary</h2><SourceBadge ai /></div>
                            {button}
                        </div>
                        <p>{plan.summary}</p>
                        {analysis.aiPlanGeneratedAt && <p className="small muted">Generated {formatDate(analysis.aiPlanGeneratedAt)}</p>}
                    </div>

                    <div className="grid-2">
                        {plan.weeklyPlan.map(w => (
                            <div key={w.week} className="card stack-sm">
                                <span className="badge badge-ai" style={{ alignSelf: "flex-start" }}>Week {w.week}</span>
                                <h3>{w.focus}</h3>
                                <ul className="bullets small">{w.tasks.map(t => <li key={t}>{t}</li>)}</ul>
                            </div>
                        ))}
                    </div>

                    <div className="grid-2" style={{ alignItems: "start" }}>
                        <div className="card stack-sm">
                            <h2>Project ideas</h2>
                            {plan.projectIdeas.map(p => (
                                <div key={p.title} className="stack-sm" style={{ padding: "0.6rem 0", borderBottom: "1px solid var(--border)" }}>
                                    <strong>{p.title}</strong>
                                    <p className="small muted">{p.description}</p>
                                    <div className="chips">{p.skills.map(s => <span key={s} className="chip">{s}</span>)}</div>
                                </div>
                            ))}
                        </div>
                        <div className="card stack-sm">
                            <h2>Interview tips</h2>
                            <ul className="bullets">{plan.interviewTips.map(t => <li key={t}>{t}</li>)}</ul>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}

// ── Page ────────────────────────────────────────────────────────────────────
const AnalysisReport = () => {
    const { analysisId } = useParams()
    const navigate = useNavigate()
    const toast = useToast()
    const [ analysis, setAnalysis ] = useState(null)
    const [ aiAvailable, setAiAvailable ] = useState(false)
    const [ error, setError ] = useState("")
    const [ tab, setTab ] = useState("match")

    useEffect(() => {
        setAnalysis(null)
        setError("")
        getAnalysis(analysisId)
            .then(data => { setAnalysis(data.analysis); setAiAvailable(data.aiAvailable) })
            .catch(err => setError(getErrorMessage(err)))
    }, [ analysisId ])

    const remove = async () => {
        if (!window.confirm("Delete this analysis report?")) return
        try {
            await deleteAnalysis(analysisId)
            toast.success("Analysis deleted.")
            navigate("/analyses")
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    if (error) return <div className="card"><EmptyState icon="alert" title="Could not load this report" text={error} action={<Link to="/analyses" className="btn btn-secondary btn-sm">Back to history</Link>} /></div>
    if (!analysis) return <LoadingBlock text="Loading analysis report..." />

    return (
        <div className="stack" style={{ gap: "1.25rem" }}>
            <div className="page-head" style={{ marginBottom: 0 }}>
                <div>
                    <Link to="/analyses" className="small">← Analysis history</Link>
                    <h1 style={{ marginTop: "0.35rem" }}>{analysis.jobTitle}{analysis.company && <span className="muted" style={{ fontWeight: 500 }}> · {analysis.company}</span>}</h1>
                    <p>Resume: {analysis.resumeName} · Analyzed {formatDate(analysis.createdAt)}</p>
                </div>
                <div className="row">
                    <Link to="/analyze" className="btn btn-secondary btn-sm"><Icon name="plus" size={14} />New analysis</Link>
                    <button className="btn btn-danger btn-sm" onClick={remove}><Icon name="trash" size={14} />Delete</button>
                </div>
            </div>

            <ScoreCard analysis={analysis} />

            <div>
                <div className="tabs" role="tablist">
                    {TABS.map(t => (
                        <button key={t.id} role="tab" aria-selected={tab === t.id} className={`tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
                            {t.label}{t.id === "ai" && " ✦"}
                        </button>
                    ))}
                </div>
                {tab === "match" && <MatchTab analysis={analysis} />}
                {tab === "gaps" && <GapsTab analysis={analysis} />}
                {tab === "recommendations" && <RecommendationsTab analysis={analysis} />}
                {tab === "ai" && (
                    <AiPlanTab
                        analysis={analysis}
                        aiAvailable={aiAvailable}
                        onGenerated={({ aiPlan, aiPlanGeneratedAt }) => setAnalysis(a => ({ ...a, aiPlan, aiPlanGeneratedAt }))}
                    />
                )}
            </div>
        </div>
    )
}

export default AnalysisReport
