import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";

export default function Register() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  // OTP Verification States
  const [step, setStep] = useState("register"); // "register" | "verify"
  const [otp, setOtp] = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Resend OTP Countdown Timer
  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Step 1: Register & Request OTP
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const res = await API.post("/auth/register", formData);
      if (res.data.success) {
        setStep("verify");
        setResendTimer(30);
        setSuccessMsg(`A 6-digit verification code has been sent to ${formData.email}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify 6-Digit OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.trim().length !== 6) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const res = await API.post("/auth/verify-otp", {
        email: formData.email,
        otp: otp.trim(),
      });

      if (res.data.success) {
        setSuccessMsg("Email verified! Redirecting to login...");
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP Handler
  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const res = await API.post("/auth/resend-otp", { email: formData.email });
      if (res.data.success) {
        setResendTimer(30);
        setSuccessMsg("A new 6-digit OTP has been sent to your email.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4 py-lg-5 min-vh-100 d-flex align-items-center">
      <div className="row g-0 w-100 shadow-lg rounded-4 overflow-hidden edu-card bg-body">
        
        {/* Left Branding & Features Panel */}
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

        {/* Right Panel: Registration OR OTP Verification */}
        <div className="col-lg-6 p-4 p-sm-5 d-flex flex-column justify-content-center bg-body">
          <div className="mx-auto w-100" style={{ maxWidth: "400px" }}>
            
            {step === "register" ? (
              <>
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

                <form onSubmit={handleRegisterSubmit} autoComplete="off">
                  {/* Chrome Autofill को रोकने के लिए डमी इनपुट्स */}
                  <input type="text" name="fakeusernameremembered" style={{ display: "none" }} />
                  <input type="password" name="fakepasswordremembered" style={{ display: "none" }} />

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
                      autoComplete="off"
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
                        Sending Verification OTP...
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
              </>
            ) : (
              /* Step 2: 6-Digit OTP Verification Screen */
              <>
                <div className="text-center text-lg-start mb-4">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-3 bg-success bg-opacity-10 text-success p-2 mb-3 fs-3">
                    ✉️
                  </div>
                  <h3 className="fw-bold mb-1">Verify Your Email</h3>
                  <p className="text-muted small">
                    We sent a 6-digit code to <strong className="text-body">{formData.email}</strong>
                  </p>
                </div>

                {error && (
                  <div className="alert alert-danger py-2 px-3 rounded-3 small d-flex align-items-center gap-2">
                    <span>⚠️</span>
                    <span>{error}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="alert alert-success py-2 px-3 rounded-3 small d-flex align-items-center gap-2">
                    <span>✅</span>
                    <span>{successMsg}</span>
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} autoComplete="off">
                  <div className="mb-4">
                    <label className="form-label small fw-semibold">Enter 6-Digit OTP</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      className="form-control form-control-lg text-center fw-bold fs-4 rounded-3"
                      style={{ letterSpacing: "8px" }}
                      placeholder="••••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-edu-primary w-100 rounded-3 shadow-sm mb-3"
                    style={{ padding: "11px" }}
                    disabled={loading || otp.length !== 6}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Verifying...
                      </>
                    ) : (
                      "Verify & Activate Account ✓"
                    )}
                  </button>
                </form>

                <div className="d-flex justify-content-between align-items-center mt-3 small">
                  <button
                    type="button"
                    className="btn btn-link p-0 text-muted text-decoration-none small"
                    onClick={() => {
                      setStep("register");
                      setOtp("");
                      setError("");
                      setSuccessMsg("");
                    }}
                  >
                    ← Change Email
                  </button>

                  <button
                    type="button"
                    className="btn btn-link p-0 fw-semibold text-primary text-decoration-none small"
                    onClick={handleResendOtp}
                    disabled={resendTimer > 0 || loading}
                  >
                    {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : "Resend OTP"}
                  </button>
                </div>
              </>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}