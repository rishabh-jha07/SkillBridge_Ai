import { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import AuthLayout from '../components/AuthLayout'
import { Spinner } from '../../../components/ui'
import { getErrorMessage } from '../../../lib/api'

/** Client-side checks mirror the backend rules, so users get instant feedback. */
function validate({ username, email, password, confirm }) {
    const errors = {}
    if (username.trim().length < 3) errors.username = "At least 3 characters."
    else if (!/^[a-zA-Z0-9_.]+$/.test(username.trim())) errors.username = "Only letters, numbers, '_' and '.'."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Enter a valid email address."
    if (password.length < 6) errors.password = "At least 6 characters."
    if (confirm !== password) errors.confirm = "Passwords do not match."
    return errors
}

const Register = () => {

    const { user, handleRegister } = useAuth()
    const navigate = useNavigate()

    const [ form, setForm ] = useState({ username: "", email: "", password: "", confirm: "" })
    const [ fieldErrors, setFieldErrors ] = useState({})
    const [ error, setError ] = useState("")
    const [ submitting, setSubmitting ] = useState(false)

    if (user) return <Navigate to="/" replace />

    const update = (key) => (e) => setForm(f => ({ ...f, [ key ]: e.target.value }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        const errors = validate(form)
        setFieldErrors(errors)
        if (Object.keys(errors).length) return

        setSubmitting(true)
        try {
            await handleRegister({ username: form.username.trim(), email: form.email.trim(), password: form.password })
            navigate('/', { replace: true })
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setSubmitting(false)
        }
    }

    const field = (key, label, type, placeholder, autoComplete) => (
        <div className="field">
            <label htmlFor={key}>{label}</label>
            <input
                className={`input ${fieldErrors[ key ] ? "invalid" : ""}`}
                value={form[ key ]} onChange={update(key)}
                type={type} id={key} name={key} placeholder={placeholder} autoComplete={autoComplete} />
            {fieldErrors[ key ] && <span className="error-text">{fieldErrors[ key ]}</span>}
        </div>
    )

    return (
        <AuthLayout>
            <div>
                <h1>Create your account</h1>
                <p className="muted">Start identifying your skill gaps in minutes.</p>
            </div>
            <form onSubmit={handleSubmit} noValidate>
                {error && <div className="form-error" role="alert">{error}</div>}
                {field("username", "Username", "text", "e.g. ankur_sharma", "username")}
                {field("email", "Email", "email", "you@example.com", "email")}
                {field("password", "Password", "password", "At least 6 characters", "new-password")}
                {field("confirm", "Confirm password", "password", "Repeat your password", "new-password")}
                <button className="btn btn-primary btn-block" disabled={submitting}>
                    {submitting ? <><Spinner /> Creating account...</> : "Create account"}
                </button>
            </form>
            <p className="muted small">Already have an account? <Link to="/login">Log in</Link></p>
        </AuthLayout>
    )
}

export default Register
