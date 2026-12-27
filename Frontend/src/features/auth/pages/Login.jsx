import { useState } from 'react'
import { useNavigate, Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import AuthLayout from '../components/AuthLayout'
import { Spinner } from '../../../components/ui'
import { getErrorMessage } from '../../../lib/api'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const Login = () => {

    const { user, handleLogin } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")
    const [ error, setError ] = useState("")
    const [ submitting, setSubmitting ] = useState(false)

    if (user) return <Navigate to="/" replace />

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        if (!EMAIL_REGEX.test(email)) return setError("Please enter a valid email address.")
        if (!password) return setError("Please enter your password.")

        setSubmitting(true)
        try {
            await handleLogin({ email, password })
            navigate(location.state?.from || '/', { replace: true })
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <AuthLayout>
            <div>
                <h1>Welcome back</h1>
                <p className="muted">Log in to continue your career preparation.</p>
            </div>
            <form onSubmit={handleSubmit} noValidate>
                {error && <div className="form-error" role="alert">{error}</div>}
                <div className="field">
                    <label htmlFor="email">Email</label>
                    <input
                        className="input" value={email} onChange={(e) => setEmail(e.target.value)}
                        type="email" id="email" name="email" placeholder="you@example.com" autoComplete="email" autoFocus />
                </div>
                <div className="field">
                    <label htmlFor="password">Password</label>
                    <input
                        className="input" value={password} onChange={(e) => setPassword(e.target.value)}
                        type="password" id="password" name="password" placeholder="Your password" autoComplete="current-password" />
                </div>
                <button className="btn btn-primary btn-block" disabled={submitting}>
                    {submitting ? <><Spinner /> Logging in...</> : "Log in"}
                </button>
            </form>
            <p className="muted small">Don't have an account? <Link to="/register">Create one</Link></p>
        </AuthLayout>
    )
}

export default Login
