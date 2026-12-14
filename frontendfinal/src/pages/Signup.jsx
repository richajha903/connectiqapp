import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useDispatch, useSelector } from "react-redux";
import { signup, clearError } from "../store/authSlice";

export default function Signup() {
  const dispatch = useDispatch();
  const { submitting, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });

  // Remove an old error when the page opens
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // One function for all inputs: uses the input's "name" to update the form
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // After signup, App.jsx sends us to Home
  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(signup(form));
  };

  return (
    <AuthLayout>
      <h2 className="auth-title">Create account 🚀</h2>
      <p className="auth-subtitle">Join ConnectIQ and start connecting</p>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-name-row">
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Full name</legend>
            <input name="name" className="input auth-input" placeholder="Mentor" value={form.name} onChange={handleChange} required />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Username</legend>
            <input name="username" className="input auth-input" placeholder="mentor" value={form.username} onChange={handleChange} required />
          </fieldset>
        </div>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Email</legend>
          <input
            name="email"
            type="email"
            className="input auth-input"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            required
          />
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Password</legend>
          <input
            name="password"
            type="password"
            className="input auth-input"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
          />
        </fieldset>

        {error && <p className="form-error">{error}</p>}

        <button className="btn btn-primary auth-submit-button" disabled={submitting}>
          {submitting ? <span className="loading loading-spinner loading-sm" /> : "Sign Up"}
        </button>
      </form>

      <p className="auth-switch-text">
        Already have an account?{" "}
        <Link to="/login" className="link link-primary auth-switch-link">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
