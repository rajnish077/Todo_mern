import { useEffect, useState } from "react";
import "../styles/addTask.css"
import { Link, useNavigate } from "react-router-dom";

const SignUp = () => {

    const [userData, setUserData] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        if (localStorage.getItem("login")) {
            navigate("/");
        }
    })

    const handleSignUp = async () => {
        console.log(userData);
        let result = await fetch('http://localhost:5000/signup', {
            method: 'POST',
            credentials: "include",
            body: JSON.stringify(userData),
            headers: {
                'Content-Type': 'application/json'
            }
        })
        result = await result.json();
        if (result.success) {
            console.log(result)
            document.cookie = "token=" + result.token;
            localStorage.setItem("login", userData.email);
            navigate("/");
            alert("Signup Successful");
        } else {
            alert("SignUp Failed");
        }
    }

    return (
        <div className="container">
            <h1>SignUp Page</h1>
            <label htmlFor="username">Username:</label>
            <input
                onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                type="text" id="username" name="username"
                placeholder="Enter your Name"
            />
            <br />
            <label htmlFor="email">Email:</label>
            <input
                onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                type="email" id="email" name="email"
                placeholder="Enter your Email"
            />
            <br />
            <label htmlFor="password">Password:</label>
            <input
                onChange={(e) => setUserData({ ...userData, password: e.target.value })}
                type="password" id="password" name="password"
                placeholder="Enter your Password"
            />
            <br />
            <button
                onClick={handleSignUp}
                className="submit"
                type="submit">Sign Up</button>
            <br /><br />
            <Link
                className="link"
                to="/login">Login</Link>
        </div>
    )
}

export default SignUp