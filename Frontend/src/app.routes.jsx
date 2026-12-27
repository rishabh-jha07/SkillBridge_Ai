import { createBrowserRouter, Navigate } from "react-router";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Protected from "./features/auth/components/Protected";
import AppLayout from "./components/AppLayout";
import Dashboard from "./features/dashboard/pages/Dashboard";
import Resumes from "./features/resume/pages/Resumes";
import Jobs from "./features/jobs/pages/Jobs";
import NewAnalysis from "./features/analysis/pages/NewAnalysis";
import AnalysisReport from "./features/analysis/pages/AnalysisReport";
import History from "./features/analysis/pages/History";
import InterviewPrep from "./features/interview/pages/Home";
import Interview from "./features/interview/pages/Interview";


export const router = createBrowserRouter([
    { path: "/login", element: <Login /> },
    { path: "/register", element: <Register /> },
    {
        // Every child route below requires login and is shown inside the sidebar layout.
        path: "/",
        element: <Protected><AppLayout /></Protected>,
        children: [
            { index: true, element: <Dashboard /> },
            { path: "resumes", element: <Resumes /> },
            { path: "jobs", element: <Jobs /> },
            { path: "analyze", element: <NewAnalysis /> },
            { path: "analyses", element: <History /> },
            { path: "analyses/:analysisId", element: <AnalysisReport /> },
            { path: "interview-prep", element: <InterviewPrep /> },
            { path: "interview/:interviewId", element: <Interview /> },
        ]
    },
    { path: "*", element: <Navigate to="/" replace /> },
])
