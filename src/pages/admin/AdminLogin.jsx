import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { EyeIcon, EyeOffIcon } from "../../components/Icons";
import logoImg from "../../assets/optimized/Eucrasia Logo.png";
import "./AdminLogin.css";

const AdminLogin = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    
    const { loginWithEmail } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        
        try {
            const { error: loginError } = await loginWithEmail(email, password);
            if (loginError) {
                setError(loginError.message);
                setLoading(false);
                return;
            }
        } catch (err) {
            setError("An unexpected error occurred.");
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-layout">
            <div className="admin-login-overlay"></div>
            <div className="admin-login-container">
                <div className="admin-login-card">
                    <div className="admin-login-header">
                        <img 
                            src={logoImg} 
                            alt="Eucrasia Logo" 
                            className="admin-login-logo"
                            onClick={() => navigate("/")}
                            style={{ cursor: 'pointer' }}
                        />
                        <h2>Admin Dashboard</h2>
                        <p>Sign in with your administrative credentials to manage orders, products, and more.</p>
                    </div>

                    <form onSubmit={handleLogin} className="admin-login-form">
                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="name@eucrasia.in"
                                className="admin-input"
                                autoComplete="admin-email"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div className="password-input-wrapper">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    placeholder="••••••••"
                                    className="admin-input"
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="admin-login-error">
                                <span>{error}</span>
                            </div>
                        )}

                        <button 
                            type="submit" 
                            disabled={loading} 
                            className="admin-login-submit"
                        >
                            {loading ? "Authenticating..." : "Access Control Center"}
                        </button>
                    </form>

                    <div className="admin-login-footer">
                        <p>© 2024 Eucrasia Pharmaceuticals India</p>
                        <button onClick={() => navigate("/")} className="back-link">← Back to website</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
