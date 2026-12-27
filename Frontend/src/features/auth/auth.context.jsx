import { createContext, useEffect, useState } from "react";
import { getMe } from "./services/auth.api";


export const AuthContext = createContext()

/**
 * Holds the logged-in user for the whole app.
 * On first load it asks the backend "who am I?" once, using the httpOnly cookie,
 * so a page refresh keeps the user logged in (persistent session).
 */
export const AuthProvider = ({ children }) => {

    const [ user, setUser ] = useState(null)
    const [ checking, setChecking ] = useState(true)

    useEffect(() => {
        getMe()
            .then(data => setUser(data.user))
            .catch(() => setUser(null))
            .finally(() => setChecking(false))
    }, [])

    return (
        <AuthContext.Provider value={{ user, setUser, checking }} >
            {children}
        </AuthContext.Provider>
    )
}
