import { createContext, useState } from "react";


export const InterviewContext = createContext()

/** Keeps the current and past interview reports while the user navigates. */
export const InterviewProvider = ({ children }) => {
    const [ report, setReport ] = useState(null)
    const [ reports, setReports ] = useState([])

    return (
        <InterviewContext.Provider value={{ report, setReport, reports, setReports }}>
            {children}
        </InterviewContext.Provider>
    )
}
