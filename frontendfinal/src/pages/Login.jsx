import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useDispatch, useSelector } from "react-redux";
import { login, clearError } from "../store/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const { submitting, error } = useSelector((state) => state.auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Remove an old error when the page opens
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // After login, App.jsx sends us to Home
  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login({ email, password }));
  };

  return (
    <AuthLayout>
      <h2 className="auth-title">Welcome back 👋</h2>
      <p className="auth-subtitle">Log in to continue to ConnectIQ</p>

      <form onSubmit={handleSubmit} className="auth-form">
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Email</legend>
          <input
            type="email"
            className="input auth-input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Password</legend>
          <input
            type="password"
            className="input auth-input"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </fieldset>

        <div className="auth-options-row">
          <label className="remember-me">
            <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" />
            Remember me
          </label>
          <a className="link link-primary link-hover">Forgot password?</a>
        </div>

        {error && <p className="form-error">{error}</p>}

        <button className="btn btn-primary auth-submit-button" disabled={submitting}>
          {submitting ? <span className="loading loading-spinner loading-sm" /> : "Log In"}
        </button>
      </form>

      <p className="auth-switch-text">
        New to ConnectIQ?{" "}
        <Link to="/signup" className="link link-primary auth-switch-link">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
