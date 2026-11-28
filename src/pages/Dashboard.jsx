import React, { useState, useEffect, useContext, useRef } from "react";
import ReactMarkdown from "react-markdown";
import API from "../api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Generator States
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [format, setFormat] = useState("bullet-points");
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);

  // App States
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const utteranceRef = useRef(null);

  const suggestions = [
    "Operating System Process Scheduling",
    "Database Normalization (1NF to BCNF)",
    "Object-Oriented Programming in Java",
    "TCP/IP vs OSI Model Architecture"
  ];

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchNotes();
  }, [user]);

  // Stop speech & close dropdown when switching notes
  useEffect(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setShowExportMenu(false);
  }, [activeNote]);

  const fetchNotes = async () => {
    try {
      const res = await API.get("/notes");
      if (res.data.success) {
        setNotes(res.data.notes);
        if (res.data.notes.length > 0 && !activeNote) {
          setActiveNote(res.data.notes[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load notes:", err);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setStatusMsg({ type: "", text: "" });

    try {
      const res = await API.post("/notes/generate", {
        topic: `${topic.trim()} (Target Level: ${difficulty}, Output Language: ${language}${
          language === "Hindi"
            ? " - Write detailed explanation in clean Hindi (Devanagari script) keeping standard technical terms in English"
            : ""
        })`,
        format
      });

      if (res.data.success) {
        const newNote = res.data.note;
        setNotes([newNote, ...notes]);
        setActiveNote(newNote);
        setTopic("");
        setStatusMsg({ type: "success", text: "Study note successfully generated & saved!" });
      }
    } catch (err) {
      setStatusMsg({
        type: "danger",
        text: err.response?.data?.message || "Generation failed. Please try again."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    try {
      await API.delete(`/notes/${id}`);
      const updatedNotes = notes.filter((n) => n.id !== id);
      setNotes(updatedNotes);
      if (activeNote?.id === id) {
        setActiveNote(updatedNotes[0] || null);
      }
      setStatusMsg({ type: "success", text: "Note deleted successfully." });
    } catch (err) {
      setStatusMsg({ type: "danger", text: "Failed to delete note." });
    }
  };

  const handleCopy = () => {
    if (!activeNote?.content) return;
    navigator.clipboard.writeText(activeNote.content);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Export as TXT
  const handleDownloadTxt = () => {
    if (!activeNote?.content) return;
    const element = document.createElement("a");
    const file = new Blob([activeNote.content], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `${activeNote.title.replace(/[^a-zA-Z0-9]/g, "_")}_Notes.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    setShowExportMenu(false);
  };

  // Export as Word Document (.doc)
  const handleDownloadDocx = () => {
    if (!activeNote) return;
    const htmlContent = document.getElementById("active-note-markdown")?.innerHTML || activeNote.content;
    const docHeader = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>${activeNote.title}</title>
      <style>
        body { font-family: Calibri, Arial, sans-serif; line-height: 1.6; }
        h1 { color: #2563eb; border-bottom: 1px solid #ccc; padding-bottom: 6px; }
        pre { background: #f4f4f5; padding: 10px; }
      </style></head><body>
      <h1>${activeNote.title}</h1>
      ${htmlContent}
      </body></html>
    `;
    const blob = new Blob(["\ufeff", docHeader], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeNote.title.replace(/[^a-zA-Z0-9]/g, "_")}_Notes.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  // Export as PDF / Print
  const handlePrintPDF = () => {
    if (!activeNote) return;
    setShowExportMenu(false);
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>${activeNote.title}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; line-height: 1.65; color: #18181b; max-width: 800px; margin: 0 auto; }
            h1 { font-size: 24px; border-bottom: 2px solid #4f46e5; padding-bottom: 8px; margin-bottom: 20px; color: #111827; }
            h2, h3 { color: #1f2937; margin-top: 20px; }
            pre { background: #f4f4f5; padding: 14px; border-radius: 8px; overflow-x: auto; }
            code { background: #f4f4f5; padding: 2px 5px; border-radius: 4px; }
          </style>
        </head>
        <body>
          <h1>${activeNote.title}</h1>
          <div>${document.getElementById("active-note-markdown")?.innerHTML || activeNote.content}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // Text-To-Speech Player (Auto-detects Hindi & English with voice loading + fallback)
  const toggleSpeech = () => {
    if (!("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!activeNote?.content) return;

    const cleanText = activeNote.content
      .replace(/[#*`>_~-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleanText) return;

    const startSpeaking = () => {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utteranceRef.current = utterance;

      const isHindi = /[\u0900-\u097F]/.test(cleanText);
      const voices = window.speechSynthesis.getVoices();

      if (isHindi) {
        utterance.lang = "hi-IN";
        const hindiVoice =
          voices.find((v) => v.lang === "hi-IN") ||
          voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ||
          voices.find((v) => v.name.toLowerCase().includes("hindi"));

        if (hindiVoice) {
          utterance.voice = hindiVoice;
        } else {
          const indianEngVoice = voices.find((v) => v.lang === "en-IN");
          if (indianEngVoice) utterance.voice = indianEngVoice;
        }
      } else {
        utterance.lang = "en-US";
        const engVoice =
          voices.find((v) => v.lang === "en-IN") ||
          voices.find((v) => v.lang.startsWith("en"));
        if (engVoice) utterance.voice = engVoice;
      }

      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = startSpeaking;
    } else {
      startSpeaking();
    }
  };

  const wordCount = activeNote?.content ? activeNote.content.trim().split(/\s+/).length : 0;
  const readTime = Math.ceil(wordCount / 180);

  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container-fluid px-3 px-lg-5 py-4 min-vh-100">
      {/* Sleek Hero Header Banner */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card p-4 text-white rounded-4 edu-hero-banner shadow-sm">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 position-relative z-1">
              <div>
                <span className="badge bg-white bg-opacity-25 text-white rounded-pill px-3 py-1 mb-2 fw-medium">
                  ✨ Workspace Ready
                </span>
                <h3 className="fw-bold mb-1">
                  Welcome back, {user?.name?.split(" ")[0] || "Learner"} 👋
                </h3>
                <p className="mb-0 text-white-50 small">
                  Synthesize exam-ready study notes, practice MCQs, and structured summaries in seconds.
                </p>
              </div>

              <div className="d-flex align-items-center gap-2">
                <div className="px-3 py-2 rounded-4 bg-white bg-opacity-10 border border-white border-opacity-25 text-end">
                  <div className="small text-white-50" style={{ fontSize: "0.75rem" }}>Library Size</div>
                  <div className="fw-bold fs-5 lh-1">{notes.length} {notes.length === 1 ? "Note" : "Notes"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Alert */}
      {statusMsg.text && (
        <div className={`alert alert-${statusMsg.type} alert-dismissible fade show rounded-3 shadow-sm border-0`} role="alert">
          {statusMsg.text}
          <button type="button" className="btn-close" onClick={() => setStatusMsg({ type: "", text: "" })}></button>
        </div>
      )}

      <div className="row g-4">
        {/* Left Column: Generator Form & Saved Notes Drawer */}
        <div className="col-lg-5 col-xl-4">
          {/* Generator Card */}
          <div className="card rounded-4 p-4 mb-4 bg-body edu-card">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="fs-5">⚡</span>
              <h5 className="fw-bold mb-0">Generate New Note</h5>
            </div>

            <form onSubmit={handleGenerate}>
              <div className="mb-3">
                <label className="form-label fw-semibold small text-muted">Topic or Study Question</label>
                <input
                  type="text"
                  className="form-control form-control-lg rounded-3 fs-6"
                  placeholder="e.g. Distributed Operating Systems"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              {/* Quick Suggestions */}
              <div className="mb-3">
                <span className="d-block small text-muted mb-2">Quick Ideas:</span>
                <div className="d-flex flex-wrap gap-1">
                  {suggestions.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="btn btn-sm rounded-pill py-1 px-2 idea-chip"
                      onClick={() => setTopic(item)}
                      disabled={loading}
                    >
                      + {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty, Format & Language Selectors */}
              <div className="row g-2 mb-4">
                <div className="col-12 col-sm-4">
                  <label className="form-label fw-semibold small text-muted">Difficulty</label>
                  <select
                    className="form-select rounded-3 small"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    disabled={loading}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div className="col-12 col-sm-4">
                  <label className="form-label fw-semibold small text-muted">Format</label>
                  <select
                    className="form-select rounded-3 small"
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    disabled={loading}
                  >
                    <option value="bullet-points">Bullet Points</option>
                    <option value="detailed-summary">Detailed Guide</option>
                    <option value="exam-prep">Exam Q&A</option>
                    <option value="mcq">Practice MCQs</option>
                  </select>
                </div>

                <div className="col-12 col-sm-4">
                  <label className="form-label fw-semibold small text-muted">Language</label>
                  <select
                    className="form-select rounded-3 small"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    disabled={loading}
                  >
                    <option value="English">English</option>
                    <option value="Hindi">हिंदी (Hindi)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-edu-primary w-100 rounded-3 shadow-sm"
                style={{ padding: "11px" }}
                disabled={loading || !topic.trim()}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Synthesizing with AI...
                  </>
                ) : (
                  "✨ Generate & Save Note"
                )}
              </button>
            </form>
          </div>

          {/* Saved Notes Drawer */}
          <div className="card rounded-4 p-3 p-sm-4 bg-body edu-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">📚 Saved Library</h6>
              <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill">
                {filteredNotes.length}
              </span>
            </div>

            <div className="mb-3">
              <input
                type="text"
                className="form-control form-control-sm rounded-pill px-3 py-2"
                placeholder="🔍 Filter saved notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="overflow-auto pe-1" style={{ maxHeight: "360px" }}>
              {filteredNotes.length === 0 ? (
                <div className="text-center py-4">
                  <div className="fs-3 mb-1 opacity-50">🗂️</div>
                  <p className="text-muted small mb-0">
                    {notes.length === 0 ? "No notes yet. Generate your first one above!" : "No matching notes found."}
                  </p>
                </div>
              ) : (
                filteredNotes.map((n) => {
                  const isActive = activeNote?.id === n.id;
                  return (
                    <div
                      key={n.id}
                      onClick={() => setActiveNote(n)}
                      className={`p-3 mb-2 rounded-3 note-list-item ${
                        isActive ? "active-note" : "bg-body-tertiary"
                      }`}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <h6 className="fw-semibold mb-1 text-truncate" style={{ maxWidth: "85%" }}>
                          {n.title}
                        </h6>
                        <button
                          className={`btn btn-sm p-0 border-0 lh-1 ${
                            isActive ? "text-white opacity-75" : "text-danger opacity-75"
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(n.id);
                          }}
                          title="Delete note"
                        >
                          ✕
                        </button>
                      </div>
                      <small className={isActive ? "text-white-50" : "text-muted"} style={{ fontSize: "0.75rem" }}>
                        {new Date(n.created_at || Date.now()).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        })}
                      </small>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Active Note Reader */}
        <div className="col-lg-7 col-xl-8">
          <div className="card rounded-4 p-4 p-lg-5 h-100 bg-body edu-card d-flex flex-column">
            {activeNote ? (
              <>
                {/* Reader Header & Action Toolbar */}
                <div className="d-flex flex-wrap justify-content-between align-items-start pb-3 mb-4 border-bottom gap-3">
                  <div>
                    <h3 className="fw-bold mb-2">{activeNote.title}</h3>
                    <div className="d-flex flex-wrap align-items-center gap-2 text-muted small">
                      <span className="badge bg-secondary bg-opacity-10 text-body rounded-pill px-2 py-1">
                        📖 {wordCount} words
                      </span>
                      <span className="badge bg-secondary bg-opacity-10 text-body rounded-pill px-2 py-1">
                        ⏱️ ~{readTime} min read
                      </span>
                    </div>
                  </div>

                  {/* Clean Action Bar */}
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    {/* Audio Reader */}
                    <button
                      onClick={toggleSpeech}
                      className={`btn btn-sm rounded-pill px-3 fw-medium ${
                        isSpeaking ? "btn-warning text-dark" : "btn-outline-primary"
                      }`}
                    >
                      {isSpeaking ? "⏹ Stop" : "🔊 Listen"}
                    </button>

                    {/* Copy Button */}
                    <button
                      onClick={handleCopy}
                      className="btn btn-outline-secondary btn-sm rounded-pill px-3 fw-medium"
                    >
                      {copySuccess ? "✓ Copied" : "📋 Copy"}
                    </button>

                    {/* Consolidated Export Dropdown (PDF, DOCX, TXT) */}
                    <div className="position-relative">
                      <button
                        type="button"
                        onClick={() => setShowExportMenu(!showExportMenu)}
                        className="btn btn-outline-success btn-sm rounded-pill px-3 fw-medium"
                      >
                        📥 Export ▾
                      </button>

                      {showExportMenu && (
                        <div
                          className="position-absolute end-0 mt-2 py-2 rounded-3 shadow-lg bg-body border z-3"
                          style={{ minWidth: "170px" }}
                        >
                          <button
                            onClick={handlePrintPDF}
                            className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2"
                          >
                            <span>🖨️</span> Save as PDF
                          </button>
                          <button
                            onClick={handleDownloadDocx}
                            className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2"
                          >
                            <span>📘</span> Word (.doc)
                          </button>
                          <button
                            onClick={handleDownloadTxt}
                            className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2"
                          >
                            <span>📄</span> Plain Text (.txt)
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(activeNote.id)}
                      className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-medium"
                      title="Delete Note"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Markdown Content Area */}
                <div
                  id="active-note-markdown"
                  className="flex-grow-1 overflow-auto pe-2 markdown-body"
                >
                  <ReactMarkdown>{activeNote.content}</ReactMarkdown>
                </div>
              </>
            ) : (
              <div className="text-center my-auto py-5">
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-10 text-primary p-4 mb-3 fs-1">
                  📝
                </div>
                <h4 className="fw-bold mb-2">Your Canvas is Ready</h4>
                <p className="text-muted small mx-auto" style={{ maxWidth: "360px" }}>
                  Enter any topic on the left to generate structured study notes, or select an existing note from your library.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}