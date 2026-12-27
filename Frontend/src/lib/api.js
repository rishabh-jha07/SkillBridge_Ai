import axios from "axios"

/**
 * One axios instance for the whole app.
 * The JWT is stored in an httpOnly cookie, so `withCredentials` makes the browser send it.
 * Set VITE_API_URL in Frontend/.env if the backend is not on http://localhost:3000.
 */
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true,
})

/** Turn any axios error into a message we can show to the user. */
export function getErrorMessage(error) {
    if (error?.response?.data?.message) return error.response.data.message
    if (error?.code === "ERR_NETWORK") return "Cannot reach the SkillBridge server. Make sure the backend is running."
    if (error?.code === "ECONNABORTED") return "The request took too long. Please try again."
    return error?.message || "Something went wrong. Please try again."
}

export const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : ""

export const formatFileSize = (bytes) =>
    !bytes ? "" : bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`

export const scoreLabel = (score) =>
    score >= 75 ? "Strong match" : score >= 50 ? "Moderate match" : "Low match"

export const scoreColor = (score) =>
    score >= 75 ? "var(--success)" : score >= 50 ? "var(--warning)" : "var(--danger)"
