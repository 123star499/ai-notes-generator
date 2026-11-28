import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";

export default function Register() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await API.post("/auth/register", formData);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4 py-lg-5 min-vh-100 d-flex align-items-center">
      <div className="row g-0 w-100 shadow-lg rounded-4 overflow-hidden edu-card bg-body">
        
        {/* Left Branding & Features Panel (Desktop पर दिखेगा) */}
        <div className="col-lg-6 d-none d-lg-flex flex-column justify-content-between p-5 text-white auth-brand-panel">
          <div className="position-relative z-1">
            <span className="badge rounded-pill px-3 py-2 mb-3 auth-feature-pill fw-medium">
              🚀 Join EduAI Study Workspace
            </span>
            <h2 className="display-6 fw-bold mb-3">
              Master Any Subject Faster with AI-Structured Notes.
            </h2>
            <p className="text-white-50 mb-4 fs-6">
              Create your free workspace to generate, organize, listen, and export high-yield academic notes anytime.
            </p>
          </div>

          <div className="position-relative z-1 d-flex flex-column gap-3 my-3">
            <div className="p-3 rounded-3 auth-feature-pill d-flex align-items-center gap-3">
              <span className="fs-4">🎯</span>
              <div>
                <h6 className="fw-bold mb-0">4 Smart Study Formats</h6>
                <small className="text-white-50">Bullet points, deep summaries, exam Q&A & MCQs</small>
              </div>
            </div>

            <div className="p-3 rounded-3 auth-feature-pill d-flex align-items-center gap-3">
              <span className="fs-4">🎧</span>
              <div>
                <h6 className="fw-bold mb-0">Built-in Audio Reader</h6>
                <small className="text-white-50">Listen to your generated notes hands-free</small>
              </div>
            </div>

            <div className="p-3 rounded-3 auth-feature-pill d-flex align-items-center gap-3">
              <span className="fs-4">🌓</span>
              <div>
                <h6 className="fw-bold mb-0">Eye-Friendly Dark & Light Modes</h6>
                <small className="text-white-50">Distraction-free reading day or night</small>
              </div>
            </div>
          </div>

          <div className="position-relative z-1 pt-3 border-top border-white border-opacity-25">
            <small className="text-white-50">Free forever workspace • Instant cloud sync</small>
          </div>
        </div>

        {/* Right Register Form Panel */}
        <div className="col-lg-6 p-4 p-sm-5 d-flex flex-column justify-content-center bg-body">
          <div className="mx-auto w-100" style={{ maxWidth: "400px" }}>
            <div className="text-center text-lg-start mb-4">
              <div className="d-inline-flex align-items-center justify-content-center rounded-3 bg-primary bg-opacity-10 text-primary p-2 mb-3 fs-3">
                🚀
              </div>
              <h3 className="fw-bold mb-1">Create Account</h3>
              <p className="text-muted small">Set up your free AI notes workspace in seconds</p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 px-3 rounded-3 small d-flex align-items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="off">
              <div className="mb-3">
                <label className="form-label small fw-semibold">Full Name</label>
                <input
                  type="text"
                  name="name"
                  autoComplete="off"
                  required
                  className="form-control form-control-lg fs-6 rounded-3"
                  placeholder="e.g. Arjun Singh"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="form-control form-control-lg fs-6 rounded-3"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">Password</label>
                <div className="input-group">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    className="form-control form-control-lg fs-6 rounded-start-3"
                    placeholder="At least 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-end-3 px-3"
                    onClick={() => setShowPassword(!showPassword)}
                    title="Toggle password visibility"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
                <div className="form-text text-muted small mt-1">
                  Must be at least 8 characters long.
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-edu-primary w-100 rounded-3 shadow-sm"
                style={{ padding: "11px" }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Creating Account...
                  </>
                ) : (
                  "Create Free Account →"
                )}
              </button>
            </form>

            <p className="text-center mt-4 mb-0 text-muted small">
              Already have an account?{" "}
              <Link to="/login" className="fw-semibold text-primary text-decoration-none">
                Sign In
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}