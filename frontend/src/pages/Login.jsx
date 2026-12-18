import { useState } from "react";
import { Link } from "react-router-dom";
import { Webhook, Eye, EyeOff, FlaskConical } from "lucide-react";

import useAuthStore from "../store/authStore";
import ThemeToggle from "../components/ThemeToggle";
import "../styles/auth.css";

function Login() {
    const { login, loading } = useAuthStore();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleDemoLogin = () => {
        setError("");

        setFormData({
            email: "nithishreddy2809@gmail.com",
            password: "12345678"
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            await login(formData);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to login. Please try again."
            );
        }
    };

    return (
        <div className="auth-page">

            <header className="auth-header">
                <div className="auth-brand">
                    <Webhook size={26} />
                    <span>HookWatch</span>
                </div>

                <ThemeToggle />
            </header>

            <main className="auth-main">
                <div className="auth-card">

                    <h1>Welcome back</h1>
                    <p className="auth-subtitle">
                        Sign in to your HookWatch account.
                    </p>

                    {error && (
                        <div className="alert alert-danger py-2" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">
                            <label htmlFor="email" className="form-label">
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                className="form-control"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="mb-4">
                            <label htmlFor="password" className="form-label">
                                Password
                            </label>

                            <div className="password-field">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    className="form-control"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn auth-submit w-100"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>

                    </form>

                    <div className="auth-demo-divider">
                        <span>or explore with a demo account</span>
                    </div>

                    <div className="auth-demo">

                        <div className="auth-demo-title">
                            <FlaskConical size={17} />
                            <span>Demo Account</span>
                        </div>

                        <p className="auth-demo-description">
                            Explore HookWatch without creating an account.
                        </p>

                        <div className="auth-demo-credentials">
                            <div>
                                <span>Email</span>
                                <strong>nithishreddy2809@gmail.com</strong>
                            </div>

                            <div>
                                <span>Password</span>
                                <strong>12345678</strong>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="auth-demo-button"
                            onClick={handleDemoLogin}
                            disabled={loading}
                        >
                            Use demo account
                        </button>

                    </div>

                    <p className="auth-bottom">
                        Don't have an account?{" "}
                        <Link to="/register">Create account</Link>
                    </p>

                </div>
            </main>

            <footer className="auth-footer">
                Webhook monitoring made simple.
            </footer>

        </div>
    );
}

export default Login;
