import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Navbar.css"
import { useEffect } from "react";

const Navbar = () => {

    const [isLoggedIn, setIsLoggedIn] = useState(localStorage.getItem("login") ? true : false);
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("login");
        // window.dispatchEvent(new Event("localStorageChange"));
        setIsLoggedIn(null)
        setTimeout(() => {
            navigate("/login")
        }, 0);

        alert("Logout Successful");
    }

    useEffect(() => {
        const handleStorageChange = () => {
            setIsLoggedIn(localStorage.getItem("login"))
        }

        window.addEventListener("localStorageChange", handleStorageChange);

        return () => {
            window.removeEventListener("localStorageChange", handleStorageChange)
        };
    }, [])

    return (
        <>
            <nav className="navbar">
                <div className="logo">
                    <h2>todo list</h2>
                </div>
                <ul className="nav-links">
                    {
                        isLoggedIn ? <>
                            <li><Link to="/">List</Link></li>
                            <li><Link to="/add">Add Task</Link></li>
                            <li><Link onClick={handleLogout}>Logout</Link></li>
                        </> : null
                    }
                </ul>
            </nav>
        </>
    )
}

export default Navbar