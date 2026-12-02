import React, { useState } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Login.css";
import logoImg from "../assets/optimized/Eucrasia Logo.png";
import { updateSEO } from "../utils/seo";

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  
  const { loginWithEmail, signupWithEmail, loginWithGoogle, user, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";

  React.useEffect(() => {
    const titleText = isSignUp ? "Sign Up | Eucrasia" : "Login | Eucrasia";
    const descText = isSignUp 
      ? "Create a new Eucrasia account to manage orders and clinical partnerships."
      : "Sign in to your Eucrasia account to manage orders and clinical partnerships.";

    const prevTitle = updateSEO({
      title: titleText,
      description: descText
    }, "/login");
    return () => { document.title = prevTitle; };
  }, [isSignUp]);

  React.useEffect(() => {
    if (!authLoading && user) {
      if (isAdmin) navigate("/admin");
      else navigate(redirectTo, { replace: true });
    }
  }, [user, isAdmin, authLoading, navigate, redirectTo]);

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMsg("");

    if (isSignUp) {
      if (!fullName) {
        setError("Full name is required.");
        setLoading(false);
        return;
      }
      const { data, error } = await signupWithEmail(email, password, fullName);
      setLoading(false);
      
      if (error) {
        setError(error.message);
      } else {
        if (data?.session) {
           // Successfully signed up and logged in, redirect handled by useEffect
        } else {
           // Might require email confirmation
           setSuccessMsg("Account created successfully! Please check your email and confirm your account.");
           setIsSignUp(false);
        }
      }
    } else {
      const { error } = await loginWithEmail(email, password);
      setLoading(false);
      if (error) setError(error.message);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    const redirectUrl = `${window.location.origin}${redirectTo}`;
    const { data, error } = await loginWithGoogle(redirectUrl);
    setLoading(false);
    if (error) setError(error.message);
    else if (data?.url) window.location.href = data.url;
  };

  return (
    <div className="auth-wrapper">
      {/* Left Panel */}
      <div className="auth-left-panel">
        <div className="auth-left-content">
          <h1 className="eu-sr">Eucrasia account</h1>
          <Link to="/" className="auth-brand" aria-label="Back to Eucrasia home">
            <img src={logoImg} alt="Eucrasia" width="236" height="144" />
          </Link>
          <div className="auth-tagline-block">
            <p>Fuel your wellness.</p>
            <p>Premium ayurveda awaits.</p>
          </div>
          <div className="auth-features">
            <div className="auth-feature-item">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>
              <span>Track your orders</span>
            </div>
            <div className="auth-feature-item">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span>Secure Checkout</span>
            </div>
            <div className="auth-feature-item">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="9" r="2"/><circle cx="15" cy="15" r="2"/><line x1="19" y1="5" x2="5" y2="19"/></svg>
              <span>Clinical-grade Ayurvedic formulations</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="auth-right-panel">
        <div className="auth-form-container">
          {/* Segmented Control */}
          <div className="auth-toggle">
            <button 
              type="button"
              className={!isSignUp ? "auth-toggle-btn active" : "auth-toggle-btn"} 
              onClick={() => { setIsSignUp(false); setError(""); setSuccessMsg(""); }}
            >
              Log in
            </button>
            <button 
              type="button"
              className={isSignUp ? "auth-toggle-btn active" : "auth-toggle-btn"} 
              onClick={() => { setIsSignUp(true); setError(""); setSuccessMsg(""); }}
            >
              Sign up
            </button>
          </div>

          <div className="auth-header">
            <h2>{isSignUp ? "Create an account" : "Welcome back"}</h2>
            <p>{isSignUp ? "Enter your details to register" : "Enter your credentials to access your account"}</p>
          </div>

          <form className="auth-form" onSubmit={handleEmailAuth}>
            {isSignUp && (
              <div className="auth-field">
                <label>Full name</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  </span>
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label>Email address</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7.00005L10.2 11.65C11.2667 12.45 12.7333 12.45 13.8 11.65L20 7"/><rect x="3" y="5" width="18" height="14" rx="2" ry="2"/></svg>
                </span>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                  type="button" 
                  className="auth-show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>

            {error && <div className="auth-error">{error}</div>}
            {successMsg && <div className="auth-success">{successMsg}</div>}

            {!isSignUp && (
              <div className="auth-forgot-password">
                <Link to="/contact">Forgot password?</Link>
              </div>
            )}

            <button type="submit" disabled={loading} className="auth-submit-btn">
              {loading ? (isSignUp ? "Creating account…" : "Logging in…") : (isSignUp ? "Sign up" : "Log in")}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <button type="button" onClick={handleGoogleLogin} disabled={loading} className="auth-google-btn">
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" width="20" height="20" />
            Continue with Google
          </button>

          <p className="auth-footer-text">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button type="button" onClick={() => { setIsSignUp(!isSignUp); setError(""); setSuccessMsg(""); }}>
              {isSignUp ? "Log in" : "Sign up"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
