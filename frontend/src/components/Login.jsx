import { useEffect, useState } from "react";
import "../styles/addTask.css";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
    const [userData, setUserData] = useState({ email: "", password: "" });
    const navigate = useNavigate();

    useEffect(() => {
        // Prevent already logged-in users from accessing login page
        const loggedIn = localStorage.getItem("login");
        if (loggedIn) {
            navigate("/");
        }
    });

    const handleLogin = async () => {
        console.log(userData)
        try {
            let response = await fetch("http://localhost:5000/login", {
                method: "POST",
                credentials: "include", // VERY IMPORTANT: send cookies with request
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(userData),
            });

            let result = await response.json();

            if (result.success) {
                // ✅ No need to manually set document.cookie
                // The server already sets the token in an HTTP-only cookie (more secure)

                localStorage.setItem("login", result.user.email);
                localStorage.setItem("userId", result.user._id); // optional for frontend use

                window.dispatchEvent(new Event("localStorageChange")); // Update Navbar, etc.
                alert("Login Successful ✅");
                navigate("/");
            } else {
                alert(result.message || "Login Failed ❌");
            }
        } catch (err) {
            console.error("Login error:", err);
            alert("Something went wrong. Please try again later.");
        }
    };

    return (
        <div className="container">
            <h1>Login Page</h1>
            <br />

            <label htmlFor="email">Email:</label>
            <input
                type="email"
                id="email"
                name="email"
                value={userData.email}
                onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                placeholder="Enter your Email"
            />
            <br />

            <label htmlFor="password">Password:</label>
            <input
                type="password"
                id="password"
                name="password"
                value={userData.password}
                onChange={(e) => setUserData({ ...userData, password: e.target.value })}
                placeholder="Enter your Password"
            />
            <br /><br />

            <button onClick={handleLogin} className="submit">Login</button>
            <br /><br />

            <Link className="link" to="/signup">SignUp</Link>
        </div>
    );
};

export default Login;
