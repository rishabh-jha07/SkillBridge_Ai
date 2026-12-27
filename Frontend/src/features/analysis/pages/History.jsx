import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"
import { getAnalyses, deleteAnalysis } from "../services/analysis.api"
import { getErrorMessage, formatDate, scoreColor, scoreLabel } from "../../../lib/api"
import { useToast } from "../../../components/Toast"
import { LoadingBlock, PageHeader, EmptyState } from "../../../components/ui"
import Icon from "../../../components/Icons"

const History = () => {
    const toast = useToast()
    const navigate = useNavigate()
    const [ analyses, setAnalyses ] = useState(null)
    const [ query, setQuery ] = useState("")
    const [ error, setError ] = useState("")

    useEffect(() => {
        getAnalyses().then(setAnalyses).catch(err => setError(getErrorMessage(err)))
    }, [])

    const remove = async (e, analysis) => {
        e.stopPropagation()
        if (!window.confirm(`Delete the analysis for "${analysis.jobTitle}"?`)) return
        try {
            await deleteAnalysis(analysis._id)
            setAnalyses(list => list.filter(a => a._id !== analysis._id))
            toast.success("Analysis deleted.")
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    const q = query.trim().toLowerCase()
    const visible = (analyses || []).filter(a =>
        !q || [ a.jobTitle, a.company, a.resumeName ].some(v => v?.toLowerCase().includes(q)))

    return (
        <>
            <PageHeader
                title="Analysis History"
                subtitle="Every resume vs. job description comparison you have run."
                actions={<Link to="/analyze" className="btn btn-primary"><Icon name="plus" size={16} />New analysis</Link>}
            />
            {error && <div className="form-error">{error}</div>}
            {!analyses && !error && <LoadingBlock text="Loading history..." />}
            {analyses && (
                <div className="card">
                    {analyses.length === 0 ? (
                        <EmptyState icon="history" title="No analyses yet" text="Run your first analysis to start tracking your progress." action={<Link to="/analyze" className="btn btn-primary btn-sm">New analysis</Link>} />
                    ) : (
                        <>
                            <div className="card-header">
                                <input className="input" style={{ maxWidth: 320 }} placeholder="Search by job, company or resume..." value={query} onChange={e => setQuery(e.target.value)} />
                                <span className="small muted">{visible.length} of {analyses.length}</span>
                            </div>
                            <div className="table-wrap">
                                <table className="table">
                                    <thead><tr><th>Job</th><th>Resume</th><th>Score</th><th>Matched</th><th>Partial</th><th>Missing</th><th>Date</th><th></th></tr></thead>
                                    <tbody>
                                        {visible.map(a => (
                                            <tr key={a._id} className="clickable" onClick={() => navigate(`/analyses/${a._id}`)}>
                                                <td><strong style={{ fontWeight: 600 }}>{a.jobTitle}</strong>{a.company && <div className="small muted">{a.company}</div>}</td>
                                                <td className="muted small" style={{ maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.resumeName}</td>
                                                <td className="nowrap"><strong style={{ color: scoreColor(a.score) }}>{a.score}%</strong> <span className="small muted">{scoreLabel(a.score)}</span></td>
                                                <td>{a.matchedSkills.length}</td>
                                                <td>{a.partialSkills.length}</td>
                                                <td>{a.missingSkills.length}</td>
                                                <td className="muted nowrap">{formatDate(a.createdAt)}</td>
                                                <td><button className="btn btn-ghost btn-sm" onClick={(e) => remove(e, a)} aria-label="Delete analysis"><Icon name="trash" size={15} /></button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>
            )}
        </>
    )
}

export default History
