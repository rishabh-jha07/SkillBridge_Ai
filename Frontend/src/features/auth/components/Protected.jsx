import { useAuth } from "../hooks/useAuth";
import { Navigate, useLocation } from "react-router";
import { LoadingBlock } from "../../../components/ui";

/** Only renders its children for logged-in users; otherwise redirects to /login. */
const Protected = ({ children }) => {
    const { checking, user } = useAuth()
    const location = useLocation()

    if (checking) {
        return <LoadingBlock text="Checking your session..." />
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }

    return children
}

export default Protected
