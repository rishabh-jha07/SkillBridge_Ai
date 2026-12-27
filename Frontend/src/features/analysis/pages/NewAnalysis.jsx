import { useEffect, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router"
import { getResumes } from "../../resume/services/resume.api"
import { getJobs } from "../../jobs/services/job.api"
import { createAnalysis } from "../services/analysis.api"
import { getErrorMessage, formatDate } from "../../../lib/api"
import { useToast } from "../../../components/Toast"
import { LoadingBlock, PageHeader, EmptyState, Spinner } from "../../../components/ui"
import Icon from "../../../components/Icons"

/**
 * Step 1: pick a resume. Step 2: pick a job description. Step 3: run the analysis.
 * ?resume=<id> and ?job=<id> in the URL preselect items (used by the Resumes/Jobs pages).
 */
const NewAnalysis = () => {
    const toast = useToast()
    const navigate = useNavigate()
    const [ params ] = useSearchParams()

    const [ resumes, setResumes ] = useState(null)
    const [ jobs, setJobs ] = useState(null)
    const [ resumeId, setResumeId ] = useState(params.get("resume"))
    const [ jobId, setJobId ] = useState(params.get("job"))
    const [ error, setError ] = useState("")
    const [ running, setRunning ] = useState(false)

    useEffect(() => {
        Promise.all([ getResumes(), getJobs() ])
            .then(([ r, j ]) => {
                setResumes(r)
                setJobs(j)
                setResumeId(id => r.some(x => x._id === id) ? id : r[ 0 ]?._id || null)
                setJobId(id => j.some(x => x._id === id) ? id : j[ 0 ]?._id || null)
            })
            .catch(err => setError(getErrorMessage(err)))
    }, [])

    const run = async () => {
        setRunning(true)
        try {
            const data = await createAnalysis({ resumeId, jobId })
            toast.success(data.message)
            navigate(`/analyses/${data.analysis._id}`)
        } catch (err) {
            toast.error(getErrorMessage(err))
            setRunning(false)
        }
    }

    if (error) return <div className="form-error">{error}</div>
    if (!resumes || !jobs) return <LoadingBlock text="Loading your resumes and job descriptions..." />

    const resume = resumes.find(r => r._id === resumeId)
    const job = jobs.find(j => j._id === jobId)

    return (
        <>
            <PageHeader title="New Skill Analysis" subtitle="Compare one of your resumes with a job description to get your compatibility score, skill gaps and a learning path." />

            <div className="grid-2" style={{ alignItems: "start" }}>
                <div className="card stack-sm">
                    <div className="row-between">
                        <h2>1. Choose a resume</h2>
                        <Link to="/resumes" className="btn btn-ghost btn-sm"><Icon name="plus" size={14} />Upload new</Link>
                    </div>
                    {resumes.length ? (
                        <div className="select-list" role="radiogroup">
                            {resumes.map(r => (
                                <button key={r._id} role="radio" aria-checked={r._id === resumeId} className={`select-item ${r._id === resumeId ? "selected" : ""}`} onClick={() => setResumeId(r._id)}>
                                    <Icon name="resume" />
                                    <div className="si-main">
                                        <div className="si-title">{r.fileName}</div>
                                        <div className="si-sub">{r.skills.length} skills · {formatDate(r.createdAt)}</div>
                                    </div>
                                    {r._id === resumeId && <Icon name="check" />}
                                </button>
                            ))}
                        </div>
                    ) : <EmptyState icon="resume" title="No resumes yet" text="Upload a PDF resume first." action={<Link to="/resumes" className="btn btn-primary btn-sm">Upload resume</Link>} />}
                </div>

                <div className="card stack-sm">
                    <div className="row-between">
                        <h2>2. Choose a job description</h2>
                        <Link to="/jobs" className="btn btn-ghost btn-sm"><Icon name="plus" size={14} />Add new</Link>
                    </div>
                    {jobs.length ? (
                        <div className="select-list" role="radiogroup">
                            {jobs.map(j => (
                                <button key={j._id} role="radio" aria-checked={j._id === jobId} className={`select-item ${j._id === jobId ? "selected" : ""}`} onClick={() => setJobId(j._id)}>
                                    <Icon name="briefcase" />
                                    <div className="si-main">
                                        <div className="si-title">{j.title}{j.company ? ` · ${j.company}` : ""}</div>
                                        <div className="si-sub">{j.requiredCount} required · {j.preferredCount} preferred skills</div>
                                    </div>
                                    {j._id === jobId && <Icon name="check" />}
                                </button>
                            ))}
                        </div>
                    ) : <EmptyState icon="briefcase" title="No job descriptions yet" text="Paste a job description first." action={<Link to="/jobs" className="btn btn-primary btn-sm">Add job description</Link>} />}
                </div>
            </div>

            <div className="card row-between" style={{ marginTop: "1.25rem" }}>
                <div>
                    <h2>3. Run the analysis</h2>
                    <p className="muted small">
                        {resume && job ? <>Comparing <strong>{resume.fileName}</strong> with <strong>{job.title}</strong>.</> : "Select a resume and a job description."}
                    </p>
                </div>
                <button className="btn btn-primary" onClick={run} disabled={!resume || !job || running}>
                    {running ? <><Spinner /> Analyzing...</> : <><Icon name="analyze" size={16} />Analyze skills</>}
                </button>
            </div>
        </>
    )
}

export default NewAnalysis
