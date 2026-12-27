import { useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { uploadResume, getResumes, getResume, deleteResume } from "../services/resume.api"
import { getErrorMessage, formatDate, formatFileSize } from "../../../lib/api"
import { useToast } from "../../../components/Toast"
import { LoadingBlock, PageHeader, EmptyState, Spinner, SkillGroups, SourceBadge } from "../../../components/ui"
import Icon from "../../../components/Icons"

const MAX_SIZE = 5 * 1024 * 1024

/** Client-side file validation (the backend checks again). */
function validateFile(file) {
    if (!file) return "Please choose a file."
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") return "Only PDF files are supported."
    if (file.size > MAX_SIZE) return "File is too large. The maximum size is 5 MB."
    return ""
}

const UploadCard = ({ onUploaded }) => {
    const toast = useToast()
    const inputRef = useRef()
    const [ file, setFile ] = useState(null)
    const [ error, setError ] = useState("")
    const [ dragging, setDragging ] = useState(false)
    const [ uploading, setUploading ] = useState(false)

    const pick = (picked) => {
        const problem = validateFile(picked)
        setError(problem)
        setFile(problem ? null : picked)
    }

    const submit = async () => {
        if (!file) return setError("Please choose a PDF resume first.")
        setUploading(true)
        setError("")
        try {
            const data = await uploadResume(file)
            toast.success(data.message)
            setFile(null)
            if (inputRef.current) inputRef.current.value = ""
            onUploaded(data.resume)
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="card stack">
            <div>
                <h2>Upload a resume</h2>
                <p className="muted small">Text-based PDF, up to 5 MB. Skills are extracted automatically.</p>
            </div>
            <label
                className={`dropzone ${dragging ? "active" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files[ 0 ]) }}
            >
                <span className="dz-icon"><Icon name="upload" size={28} /></span>
                <span className="dz-title">{file ? file.name : "Click to choose or drag & drop"}</span>
                <span className="dz-sub">{file ? formatFileSize(file.size) : "PDF only · max 5 MB"}</span>
                <input ref={inputRef} type="file" accept=".pdf,application/pdf" hidden onChange={(e) => pick(e.target.files[ 0 ])} />
            </label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="btn btn-primary" onClick={submit} disabled={!file || uploading}>
                {uploading ? <><Spinner /> Extracting skills...</> : <><Icon name="upload" size={16} />Upload & analyze</>}
            </button>
        </div>
    )
}

const ResumeDetail = ({ resume, onDelete }) => {
    const [ text, setText ] = useState(null)
    const [ showText, setShowText ] = useState(false)
    const [ loadingText, setLoadingText ] = useState(false)
    const toast = useToast()

    useEffect(() => { setText(null); setShowText(false) }, [ resume._id ])

    const toggleText = async () => {
        if (!showText && text === null) {
            setLoadingText(true)
            try {
                setText((await getResume(resume._id)).text)
            } catch (err) {
                toast.error(getErrorMessage(err))
                setLoadingText(false)
                return
            }
            setLoadingText(false)
        }
        setShowText(s => !s)
    }

    const mentions = Object.fromEntries(resume.skills.map(s => [ s.name, s.mentions ]))
    const { experience, education, sections } = resume
    const signals = [
        sections?.projects && "Projects section",
        (sections?.experience || sections?.internships) && "Work / internship experience",
        sections?.certifications && "Certifications",
        sections?.achievements && "Achievements",
    ].filter(Boolean)

    return (
        <div className="card stack">
            <div className="row-between" style={{ alignItems: "flex-start" }}>
                <div>
                    <h2 style={{ wordBreak: "break-word" }}>{resume.fileName}</h2>
                    <p className="muted small">Uploaded {formatDate(resume.createdAt)} · {formatFileSize(resume.fileSize)} · {resume.wordCount} words</p>
                </div>
                <div className="row">
                    <Link to={`/analyze?resume=${resume._id}`} className="btn btn-primary btn-sm"><Icon name="analyze" size={14} />Analyze against a job</Link>
                    <button className="btn btn-danger btn-sm" onClick={() => onDelete(resume)}><Icon name="trash" size={14} />Delete</button>
                </div>
            </div>

            <div className="grid-3">
                <div className="stat"><span className="stat-label">Technical skills</span><span className="stat-value">{resume.skills.length}</span></div>
                <div className="stat"><span className="stat-label">Categories</span><span className="stat-value">{Object.keys(resume.skillsByCategory).length}</span></div>
                <div className="stat"><span className="stat-label">Experience stated</span><span className="stat-value">{experience?.years ? `${experience.years} yrs` : "–"}</span></div>
            </div>

            <div className="divider" style={{ margin: 0 }} />

            <div className="row-between">
                <h3>Extracted skills</h3>
                <SourceBadge />
            </div>
            {resume.skills.length
                ? <SkillGroups groups={resume.skillsByCategory} mentions={mentions} />
                : <div className="notice warning"><Icon name="alert" />No skills from the SkillBridge dictionary were found. Check that your resume lists technologies by name (e.g. "React", "MySQL").</div>}
            <p className="small muted">×N shows how many times a skill appears. Skills mentioned in projects/experience count as stronger evidence.</p>

            <div className="divider" style={{ margin: 0 }} />

            <div className="grid-2">
                <div className="stack-sm">
                    <h3>Qualifications</h3>
                    <dl className="kv">
                        <dt>Degree</dt><dd>{education?.degrees?.length ? education.degrees.join(", ") : "Not detected"}</dd>
                        <dt>Field</dt><dd>{education?.fields?.length ? education.fields.join(", ") : "Not detected"}</dd>
                    </dl>
                </div>
                <div className="stack-sm">
                    <h3>Resume sections found</h3>
                    {signals.length ? <div className="chips">{signals.map(s => <span key={s} className="chip chip-matched">{s}</span>)}</div> : <p className="small muted">None detected</p>}
                </div>
            </div>

            <button className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start" }} onClick={toggleText} disabled={loadingText}>
                {loadingText ? <Spinner /> : null}{showText ? "Hide extracted text" : "Show extracted text"}
            </button>
            {showText && <div className="pre-text">{text}</div>}
        </div>
    )
}

const Resumes = () => {
    const toast = useToast()
    const [ resumes, setResumes ] = useState(null)
    const [ selectedId, setSelectedId ] = useState(null)
    const [ error, setError ] = useState("")

    useEffect(() => {
        getResumes()
            .then(list => { setResumes(list); setSelectedId(list[ 0 ]?._id || null) })
            .catch(err => setError(getErrorMessage(err)))
    }, [])

    const handleUploaded = (resume) => {
        setResumes(list => [ resume, ...(list || []) ])
        setSelectedId(resume._id)
    }

    const handleDelete = async (resume) => {
        if (!window.confirm(`Delete "${resume.fileName}"? Past analysis reports are kept.`)) return
        try {
            await deleteResume(resume._id)
            const rest = resumes.filter(r => r._id !== resume._id)
            setResumes(rest)
            setSelectedId(rest[ 0 ]?._id || null)
            toast.success("Resume deleted.")
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    const selected = resumes?.find(r => r._id === selectedId)

    return (
        <>
            <PageHeader title="My Resumes" subtitle="Upload your resume to extract programming languages, frameworks, tools and qualifications." />
            {error && <div className="form-error">{error}</div>}
            {!resumes && !error && <LoadingBlock text="Loading resumes..." />}
            {resumes && (
                <div className="split">
                    <div className="stack">
                        <UploadCard onUploaded={handleUploaded} />
                        {resumes.length > 0 && (
                            <div className="card stack-sm">
                                <h3>Uploaded resumes ({resumes.length})</h3>
                                <div className="select-list">
                                    {resumes.map(r => (
                                        <button key={r._id} className={`select-item ${r._id === selectedId ? "selected" : ""}`} onClick={() => setSelectedId(r._id)}>
                                            <Icon name="resume" />
                                            <div className="si-main">
                                                <div className="si-title">{r.fileName}</div>
                                                <div className="si-sub">{r.skills.length} skills · {formatDate(r.createdAt)}</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    {selected
                        ? <ResumeDetail resume={selected} onDelete={handleDelete} />
                        : <div className="card"><EmptyState icon="resume" title="No resume uploaded yet" text="Upload your resume as a PDF. SkillBridge will extract your technical skills, education and experience signals." /></div>}
                </div>
            )}
        </>
    )
}

export default Resumes
