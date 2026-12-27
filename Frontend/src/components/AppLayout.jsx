import { useState } from "react"
import { NavLink, Outlet, useNavigate, Link } from "react-router"
import { useAuth } from "../features/auth/hooks/useAuth"
import { useToast } from "./Toast"
import Icon from "./Icons"

const NAV = [
    { section: "Overview" },
    { to: "/", label: "Dashboard", icon: "dashboard", end: true },
    { section: "Skill analysis" },
    { to: "/resumes", label: "My Resumes", icon: "resume" },
    { to: "/jobs", label: "Job Descriptions", icon: "briefcase" },
    { to: "/analyze", label: "New Analysis", icon: "analyze" },
    { to: "/analyses", label: "Analysis History", icon: "history" },
    { section: "AI tools" },
    { to: "/interview-prep", label: "Interview Prep", icon: "interview" },
]

/** Sidebar + main content area for every logged-in page. */
const AppLayout = () => {
    const { user, handleLogout } = useAuth()
    const toast = useToast()
    const navigate = useNavigate()
    const [ open, setOpen ] = useState(false)

    const logout = async () => {
        await handleLogout()
        toast.info("You have been logged out.")
        navigate("/login")
    }

    const brand = (
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
            <span className="brand-mark"><Icon name="logo" size={20} /></span>
            <div>
                <div className="brand-name">SkillBridge</div>
                <div className="brand-tag">Career & Job Preparation</div>
            </div>
        </Link>
    )

    return (
        <div className="app-shell">
            <header className="topbar">
                {brand}
                <button className="btn btn-ghost btn-sm" onClick={() => setOpen(true)} aria-label="Open menu">
                    <Icon name="menu" size={22} />
                </button>
            </header>

            <div className={`sidebar-backdrop ${open ? "open" : ""}`} onClick={() => setOpen(false)} />

            <aside className={`sidebar ${open ? "open" : ""}`}>
                {brand}
                <nav className="nav">
                    {NAV.map((item, i) => item.section
                        ? <div key={i} className="nav-section">{item.section}</div>
                        : (
                            <NavLink key={item.to} to={item.to} end={item.end} className="nav-link" onClick={() => setOpen(false)}>
                                <Icon name={item.icon} size={18} />
                                {item.label}
                            </NavLink>
                        ))}
                </nav>
                <div className="sidebar-user">
                    <div className="avatar">{user?.username?.[ 0 ] || "?"}</div>
                    <div className="who">
                        <strong>{user?.username}</strong>
                        <span>{user?.email}</span>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={logout} title="Log out" aria-label="Log out">
                        <Icon name="logout" size={18} />
                    </button>
                </div>
            </aside>

            <main className="main">
                <div className="main-inner">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}

export default AppLayout
