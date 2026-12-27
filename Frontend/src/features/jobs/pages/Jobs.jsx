import { useEffect, useState } from "react"
import { Link } from "react-router"
import { createJob, getJobs, deleteJob } from "../services/job.api"
import { getErrorMessage, formatDate } from "../../../lib/api"
import { useToast } from "../../../components/Toast"
import { LoadingBlock, PageHeader, EmptyState, Spinner, SourceBadge } from "../../../components/ui"
import Icon from "../../../components/Icons"

const MAX_CHARS = 20000

const SAMPLE_JD = `Junior Full Stack Developer
Requirements:
- Strong knowledge of JavaScript, HTML and CSS
- Experience building UIs with React
- REST API development with Node.js and Express.js
- Working knowledge of MongoDB or another database
- Familiar with Git and GitHub
Nice to have:
- TypeScript, Docker
- Experience with AWS is a plus
Bachelor's degree in Computer Science or a related field`

const JobForm = ({ onCreated }) => {
    const toast = useToast()
    const [ title, setTitle ] = useState("")
    const [ company, setCompany ] = useState("")
    const [ text, setText ] = useState("")
    const [ error, setError ] = useState("")
    const [ saving, setSaving ] = useState(false)

    const submit = async (e) => {
        e.preventDefault()
        setError("")
        if (text.trim().length < 50) return setError("Please paste the full job description (at least 50 characters).")
        setSaving(true)
        try {
            const data = await createJob({ title: title.trim(), company: company.trim(), text })
            toast.success(data.message)
            setTitle(""); setCompany(""); setText("")
            onCreated(data.job)
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setSaving(false)
        }
    }

    return (
        <form className="card stack" onSubmit={submit} noValidate>
            <div className="row-between">
                <div>
                    <h2>Add a job description</h2>
                    <p className="muted small">Paste the posting. Sections like "Nice to have" are detected automatically.</p>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(SAMPLE_JD)}>Use sample</button>
            </div>
            <div className="grid-2" style={{ gap: "0.75rem" }}>
                <div className="field">
                    <label htmlFor="title">Job title</label>
                    <input id="title" className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Frontend Developer" maxLength={120} />
                </div>
                <div className="field">
                    <label htmlFor="company">Company <span className="muted">(optional)</span></label>
                    <input id="company" className="input" value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Infosys" maxLength={120} />
                </div>
            </div>
            <div className="field">
                <label htmlFor="jd">Job description</label>
                <textarea id="jd" className="textarea" value={text} onChange={e => setText(e.target.value)} maxLength={MAX_CHARS}
                    placeholder={"Paste the full job description here, including the requirements...\n\nTip: keep headings such as 'Requirements' and 'Nice to have' so SkillBridge can tell required skills from preferred ones."} />
                <span className="hint" style={{ textAlign: "right" }}>{text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters</span>
            </div>
            <p className="small muted">If you leave the title empty, the first line of the description is used.</p>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="btn btn-primary" disabled={saving}>
                {saving ? <><Spinner /> Analyzing...</> : <><Icon name="briefcase" size={16} />Analyze job description</>}
            </button>
        </form>
    )
}

const JobDetail = ({ job, onDelete }) => {
    const required = job.skills.filter(s => s.importance === "required")
    const preferred = job.skills.filter(s => s.importance === "preferred")

    const groupNames = (skills) => skills.reduce((g, s) => ({ ...g, [ s.category ]: [ ...(g[ s.category ] || []), s.name ] }), {})

    return (
        <div className="card stack">
            <div className="row-between" style={{ alignItems: "flex-start" }}>
                <div>
                    <h2>{job.title}</h2>
                    <p className="muted small">{job.company ? `${job.company} · ` : ""}Added {formatDate(job.createdAt)}</p>
                </div>
                <div className="row">
                    <Link to={`/analyze?job=${job._id}`} className="btn btn-primary btn-sm"><Icon name="analyze" size={14} />Analyze my resume</Link>
                    <button className="btn btn-danger btn-sm" onClick={() => onDelete(job)}><Icon name="trash" size={14} />Delete</button>
                </div>
            </div>

            <div className="grid-3">
                <div className="stat"><span className="stat-label">Required skills</span><span className="stat-value">{job.requiredCount}</span></div>
                <div className="stat"><span className="stat-label">Preferred skills</span><span className="stat-value">{job.preferredCount}</span></div>
                <div className="stat"><span className="stat-label">Min. experience</span><span className="stat-value">{job.experience?.minYears ? `${job.experience.minYears}+ yrs` : "–"}</span></div>
            </div>

            <div className="row-between"><h3>Required skills</h3><SourceBadge /></div>
            {required.length ? <CategoryChips groups={groupNames(required)} /> : <p className="small muted">None detected.</p>}

            <h3>Preferred / nice-to-have skills</h3>
            {preferred.length ? <CategoryChips groups={groupNames(preferred)} variant="chip-preferred" /> : <p className="small muted">None detected.</p>}

            {job.education?.degrees?.length > 0 && (
                <>
                    <h3>Qualifications</h3>
                    <p className="small">{job.education.degrees.join(", ")}{job.education.fields.length ? ` in ${job.education.fields.join(" / ")}` : ""}</p>
                </>
            )}
        </div>
    )
}

const CategoryChips = ({ groups, variant = "" }) => (
    <div className="stack-sm">
        {Object.entries(groups).map(([ category, names ]) => (
            <div key={category} className="row" style={{ alignItems: "flex-start", gap: "0.5rem" }}>
                <span className="small muted" style={{ minWidth: 170 }}>{category}</span>
                <div className="chips" style={{ flex: 1 }}>{names.map(n => <span key={n} className={`chip ${variant}`}>{n}</span>)}</div>
            </div>
        ))}
    </div>
)

const Jobs = () => {
    const toast = useToast()
    const [ jobs, setJobs ] = useState(null)
    const [ selectedId, setSelectedId ] = useState(null)
    const [ error, setError ] = useState("")

    useEffect(() => {
        getJobs()
            .then(list => { setJobs(list); setSelectedId(list[ 0 ]?._id || null) })
            .catch(err => setError(getErrorMessage(err)))
    }, [])

    const handleCreated = (job) => {
        setJobs(list => [ job, ...(list || []) ])
        setSelectedId(job._id)
    }

    const handleDelete = async (job) => {
        if (!window.confirm(`Delete "${job.title}"? Past analysis reports are kept.`)) return
        try {
            await deleteJob(job._id)
            const rest = jobs.filter(j => j._id !== job._id)
            setJobs(rest)
            setSelectedId(rest[ 0 ]?._id || null)
            toast.success("Job description deleted.")
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    const selected = jobs?.find(j => j._id === selectedId)

    return (
        <>
            <PageHeader title="Job Descriptions" subtitle="Paste job postings to extract required languages, frameworks, tools and qualifications." />
            {error && <div className="form-error">{error}</div>}
            {!jobs && !error && <LoadingBlock text="Loading job descriptions..." />}
            {jobs && (
                <div className="stack" style={{ gap: "1.25rem" }}>
                    <div className="grid-2" style={{ alignItems: "start" }}>
                        <JobForm onCreated={handleCreated} />
                        {selected
                            ? <JobDetail job={selected} onDelete={handleDelete} />
                            : <div className="card"><EmptyState icon="briefcase" title="No job descriptions yet" text="Paste a job description to see which skills it requires. Try the sample to see how it works." /></div>}
                    </div>
                    {jobs.length > 0 && (
                        <div className="card">
                            <div className="card-header"><h2>Saved job descriptions ({jobs.length})</h2></div>
                            <div className="table-wrap">
                                <table className="table">
                                    <thead><tr><th>Title</th><th>Company</th><th>Required</th><th>Preferred</th><th>Added</th></tr></thead>
                                    <tbody>
                                        {jobs.map(j => (
                                            <tr key={j._id} className="clickable" onClick={() => setSelectedId(j._id)} style={j._id === selectedId ? { background: "var(--primary-soft)" } : undefined}>
                                                <td><strong style={{ fontWeight: 600 }}>{j.title}</strong></td>
                                                <td className="muted">{j.company || "–"}</td>
                                                <td>{j.requiredCount}</td>
                                                <td>{j.preferredCount}</td>
                                                <td className="muted nowrap">{formatDate(j.createdAt)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </>
    )
}

export default Jobs
