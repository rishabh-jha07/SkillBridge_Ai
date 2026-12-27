import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useInterview } from '../hooks/useInterview.js'
import { getErrorMessage, formatDate, formatFileSize, scoreColor } from '../../../lib/api'
import { useToast } from '../../../components/Toast'
import { PageHeader, Spinner, SourceBadge } from '../../../components/ui'
import Icon from '../../../components/Icons'

const MAX_JD = 5000
const MAX_SIZE = 5 * 1024 * 1024

/**
 * Interview Prep (AI feature from the original project).
 * Generates likely technical/behavioral questions and a day-wise preparation plan with Gemini.
 */
const InterviewPrep = () => {

    const { loading, generateReport, getReports, reports } = useInterview()
    const toast = useToast()
    const navigate = useNavigate()
    const resumeInputRef = useRef()

    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ resumeFile, setResumeFile ] = useState(null)
    const [ error, setError ] = useState("")

    useEffect(() => {
        getReports().catch(err => toast.error(getErrorMessage(err)))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const pickFile = (file) => {
        if (!file) return setResumeFile(null)
        if (!file.name.toLowerCase().endsWith(".pdf")) return setError("Only PDF resumes are supported.")
        if (file.size > MAX_SIZE) return setError("File is too large. The maximum size is 5 MB.")
        setError("")
        setResumeFile(file)
    }

    const handleGenerateReport = async () => {
        setError("")
        if (jobDescription.trim().length < 50) return setError("Please paste the full job description (at least 50 characters).")
        if (!resumeFile && !selfDescription.trim()) return setError("Upload a resume or write a short self-description.")
        try {
            const data = await generateReport({ jobDescription, selfDescription, resumeFile })
            toast.success("Interview plan generated.")
            navigate(`/interview/${data._id}`)
        } catch (err) {
            setError(getErrorMessage(err))
        }
    }

    return (
        <>
            <PageHeader
                title="Interview Prep"
                subtitle="Generate likely interview questions, model answers and a day-wise preparation plan for a specific job."
                actions={<SourceBadge ai />}
            />

            <div className="card stack">
                <div className="grid-2" style={{ alignItems: "start" }}>
                    <div className="field">
                        <label htmlFor="jd">Target job description <span style={{ color: "var(--danger)" }}>*</span></label>
                        <textarea
                            id="jd"
                            value={jobDescription}
                            onChange={(e) => { setJobDescription(e.target.value) }}
                            className='textarea'
                            style={{ minHeight: 320 }}
                            placeholder={`Paste the full job description here...\ne.g. 'Frontend Engineer: proficiency in React, TypeScript and REST APIs...'`}
                            maxLength={MAX_JD}
                        />
                        <span className='hint' style={{ textAlign: "right" }}>{jobDescription.length} / {MAX_JD} characters</span>
                    </div>

                    <div className="stack">
                        <div className="field">
                            <label>Resume <span className="muted">(PDF, max 5 MB, recommended)</span></label>
                            <label className='dropzone' htmlFor='resume' style={{ padding: "1.25rem 1rem" }}>
                                <span className='dz-icon'><Icon name="upload" size={24} /></span>
                                <span className='dz-title'>{resumeFile ? resumeFile.name : "Click to upload your resume"}</span>
                                <span className='dz-sub'>{resumeFile ? formatFileSize(resumeFile.size) : "PDF only"}</span>
                                <input ref={resumeInputRef} hidden type='file' id='resume' name='resume' accept='.pdf,application/pdf' onChange={(e) => pickFile(e.target.files[ 0 ])} />
                            </label>
                        </div>

                        <div className="field">
                            <label htmlFor='selfDescription'>Or a quick self-description</label>
                            <textarea
                                value={selfDescription}
                                onChange={(e) => { setSelfDescription(e.target.value) }}
                                id='selfDescription'
                                className='textarea'
                                style={{ minHeight: 120 }}
                                placeholder="Briefly describe your experience, key skills and projects if you don't have a resume handy..."
                            />
                        </div>

                        <div className="notice ai">
                            <Icon name="sparkles" />
                            <span>Uses Google Gemini. Either a resume or a self-description is required. Generation takes about 30 seconds.</span>
                        </div>
                    </div>
                </div>

                {error && <div className="form-error" role="alert">{error}</div>}

                <div className="row-between">
                    <span className="small muted">Requires GOOGLE_GENAI_API_KEY on the server.</span>
                    <button onClick={handleGenerateReport} className='btn btn-ai' disabled={loading}>
                        {loading ? <><Spinner /> Generating your plan...</> : <><Icon name="sparkles" size={16} />Generate interview strategy</>}
                    </button>
                </div>
            </div>

            {reports.length > 0 && (
                <div className="card" style={{ marginTop: "1.25rem" }}>
                    <div className="card-header"><h2>My interview plans</h2></div>
                    <div className="table-wrap">
                        <table className="table">
                            <thead><tr><th>Role</th><th>AI match estimate</th><th>Generated</th></tr></thead>
                            <tbody>
                                {reports.map(report => (
                                    <tr key={report._id} className="clickable" onClick={() => navigate(`/interview/${report._id}`)}>
                                        <td><strong style={{ fontWeight: 600 }}>{report.title || 'Untitled position'}</strong></td>
                                        <td><strong style={{ color: scoreColor(report.matchScore) }}>{report.matchScore}%</strong></td>
                                        <td className="muted">{formatDate(report.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="small muted" style={{ marginTop: "0.75rem" }}>The match estimate here is the AI's own opinion. For a transparent, formula-based score use <strong>New Analysis</strong>.</p>
                </div>
            )}
        </>
    )
}

export default InterviewPrep
