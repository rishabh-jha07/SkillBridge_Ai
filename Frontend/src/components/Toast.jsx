import { createContext, useCallback, useContext, useState } from "react"

/**
 * Success / error notifications.
 * Usage inside any component:
 *     const toast = useToast()
 *     toast.success("Saved!")   toast.error("Something failed")
 */
const ToastContext = createContext(null)

let nextId = 1

export const ToastProvider = ({ children }) => {
    const [ toasts, setToasts ] = useState([])

    const remove = useCallback((id) => setToasts(list => list.filter(t => t.id !== id)), [])

    const show = useCallback((type, message) => {
        const id = nextId++
        setToasts(list => [ ...list.slice(-3), { id, type, message } ])
        setTimeout(() => remove(id), type === "error" ? 6000 : 4000)
    }, [ remove ])

    const [ api ] = useState(() => ({
        success: (m) => show("success", m),
        error: (m) => show("error", m),
        info: (m) => show("info", m),
    }))

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="toasts" aria-live="polite">
                {toasts.map(t => (
                    <div key={t.id} className={`toast ${t.type}`} role={t.type === "error" ? "alert" : "status"}>
                        <p>{t.message}</p>
                        <button onClick={() => remove(t.id)} aria-label="Dismiss">×</button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    )
}

export const useToast = () => {
    const context = useContext(ToastContext)
    if (!context) throw new Error("useToast must be used within a ToastProvider")
    return context
}
