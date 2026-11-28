import React from "react";

function Footer() {
  return (
    <footer className="bg-body text-body mt-auto border-top shadow-sm">
      <div className="container py-4">
        <div className="row align-items-center g-3">
          
          <div className="col-12 col-md-4 text-center text-md-start">
            <h5 className="fw-bold mb-1">
              🧠 Edu<span className="text-primary">AI</span>
            </h5>
            <small className="text-muted">
              Smart learning powered by Artificial Intelligence.
            </small>
          </div>

          <div className="col-12 col-md-4 text-center">
            <span className="badge bg-primary bg-opacity-10 border border-primary border-opacity-25 text-body px-3 py-2 rounded-pill small fw-medium">
              Crafted with ❤️ by <strong className="text-primary">Arjun Singh</strong>
            </span>
          </div>

          <div className="col-12 col-md-4 text-center text-md-end">
            <small className="text-muted">
              © 2026 EduAI. All Rights Reserved.
            </small>
          </div>

        </div>
      </div>
    </footer>
  );
}

export default Footer;