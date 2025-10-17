import { Navigate } from "react-router-dom"


const Protected = ({ children }) => {
    if (!localStorage.getItem("login")) {
        return (
            <>
                <div>
                    <Navigate to="/login" replace />
                    <h1>Please Login to access this page</h1>
                </div>
            </>
        )
    }
    return children
}

export default Protected