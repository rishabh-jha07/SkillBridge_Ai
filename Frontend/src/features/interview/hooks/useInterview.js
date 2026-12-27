import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf } from "../services/interview.api"
import { useContext, useState } from "react"
import { InterviewContext } from "../interview.context"

/**
 * Interview Prep (AI feature). All functions throw on failure so pages can show the error.
 * Pages call getReports()/getReportById() themselves (no hidden auto-fetching).
 */
export const useInterview = () => {

    const context = useContext(InterviewContext)

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { report, setReport, reports, setReports } = context
    const [ loading, setLoading ] = useState(false)

    const run = async (task) => {
        setLoading(true)
        try {
            return await task()
        } finally {
            setLoading(false)
        }
    }

    const generateReport = ({ jobDescription, selfDescription, resumeFile }) => run(async () => {
        const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
        setReport(response.interviewReport)
        return response.interviewReport
    })

    const getReportById = (interviewId) => run(async () => {
        const response = await getInterviewReportById(interviewId)
        setReport(response.interviewReport)
        return response.interviewReport
    })

    const getReports = () => run(async () => {
        const response = await getAllInterviewReports()
        setReports(response.interviewReports)
        return response.interviewReports
    })

    const getResumePdf = (interviewReportId) => run(async () => {
        const blob = await generateResumePdf({ interviewReportId })
        const url = window.URL.createObjectURL(new Blob([ blob ], { type: "application/pdf" }))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", `resume_${interviewReportId}.pdf`)
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.URL.revokeObjectURL(url)
    })

    return { loading, report, reports, generateReport, getReportById, getReports, getResumePdf }

}
