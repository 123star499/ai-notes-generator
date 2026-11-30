import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function SeoSampleSection() {
  const [selectedLang, setSelectedLang] = useState("English");

  const sampleNotes = [
    {
      id: "dbms",
      subject: "Database Management System (DBMS)",
      titleEn: "Database Normalization (1NF, 2NF, 3NF & BCNF)",
      titleHi: "डेटाबेस नॉर्मलाइज़ेशन (1NF, 2NF, 3NF और BCNF)",
      summaryEn:
        "Normalization is a systematic database design technique used to eliminate data redundancy and undesirable insertion, update, and deletion anomalies by decomposing large tables into smaller, well-structured relations.",
      summaryHi:
        "Normalization एक डेटाबेस डिज़ाइन प्रक्रिया है जिसका उपयोग डेटा के दोहराव (Redundancy) को कम करने और Insertion, Update तथा Deletion जैसी गड़बड़ियों को समाप्त करने के लिए किया जाता है।",
      points: [
        "1NF (First Normal Form): Ensures every column holds atomic (indivisible) values with no repeating groups.",
        "2NF (Second Normal Form): Must be in 1NF and have no partial dependency on a composite primary key.",
        "3NF (Third Normal Form): Must be in 2NF and have no transitive dependency (non-key attribute depending on another non-key attribute)."
      ]
    },
    {
      id: "java",
      subject: "Core Java Programming",
      titleEn: "Four Pillars of Object-Oriented Programming (OOPs)",
      titleHi: "Java में Object-Oriented Programming (OOPs) के चार मुख्य सिद्धांत",
      summaryEn:
        "Object-Oriented Programming organizes software design around objects and classes rather than functions, improving code reusability, modularity, and security in enterprise Java applications.",
      summaryHi:
        "OOPs एक प्रोग्रामिंग मॉडल है जो कोड को Objects और Classes के रूप में व्यवस्थित करता है। इससे कोड को दोबारा उपयोग करना (Reusability) और सुरक्षित रखना आसान हो जाता है।",
      points: [
        "Encapsulation: Wrapping data (variables) and code (methods) together into a single unit (Class) using private access modifiers.",
        "Inheritance: Allows a child class to acquire properties and behaviors of a parent class using the 'extends' keyword.",
        "Polymorphism: Ability of a method to perform different tasks via Compile-time (Overloading) and Runtime (Overriding)."
      ]
    },
    {
      id: "os",
      subject: "Operating Systems",
      titleEn: "CPU Process Scheduling Algorithms Comparison",
      titleHi: "ऑपरेटिंग सिस्टम में CPU प्रोसेस शेड्यूलिंग एल्गोरिदम",
      summaryEn:
        "CPU scheduling determines which process in the ready queue gets allocated to the CPU core next, maximizing CPU utilization and minimizing waiting and turnaround times.",
      summaryHi:
        "CPU Scheduling यह तय करता है कि Ready Queue में मौजूद किस प्रोसेस को पहले CPU दिया जाएगा, ताकि सिस्टम की स्पीड बढ़े और Waiting Time कम हो।",
      points: [
        "FCFS (First-Come, First-Served): Non-preemptive scheduling that executes processes strictly in arrival order.",
        "SJF (Shortest Job First): Selects the process with the smallest execution burst time, giving minimum average waiting time.",
        "Round Robin (RR): Preemptive algorithm designed for time-sharing systems using a fixed Time Quantum."
      ]
    }
  ];

  const faqs = [
    {
      q: "How can I generate free AI study notes in Hindi and English?",
      a: "Sign up for a free EduAI account, enter any syllabus topic, choose your preferred difficulty level and format (Bullet Points, Detailed Guide, Exam Q&A, or MCQs), and select either English or Hindi to generate structured notes in seconds."
    },
    {
      q: "Can I download my generated AI notes as PDF or Word documents?",
      a: "Yes. Every note generated on EduAI can be exported directly as a formatted PDF, Microsoft Word (.doc), or Plain Text (.txt) file, or listened to using the built-in bilingual Audio Reader."
    },
    {
      q: "Is EduAI useful for BCA, MCA, B.Tech, and competitive exam preparation?",
      a: "Yes. EduAI is specifically tailored for computer science and college students preparing for semester exams, technical interviews, and quick last-minute revision."
    }
  ];

  return (
    <section className="py-5 border-top bg-body-tertiary">
      <div className="container px-3 px-lg-5">
        {/* Section Heading for Search Engines */}
        <div className="text-center mx-auto mb-5" style={{ maxWidth: "720px" }}>
          <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-2 mb-2 fw-semibold">
            📚 Free Exam Study Material & AI Samples
          </span>
          <h2 className="fw-bold mb-3">
            Explore Sample AI-Generated Study Notes in English & Hindi
          </h2>
          <p className="text-muted">
            Preview how <strong>EduAI</strong> transforms complex Computer Science, BCA, MCA, and B.Tech syllabus topics into crisp, exam-ready revision guides.
          </p>

          {/* Language Preview Toggle */}
          <div className="btn-group mt-2" role="group" aria-label="Sample Language Toggle">
            <button
              type="button"
              className={`btn btn-sm px-3 fw-medium ${
                selectedLang === "English" ? "btn-primary" : "btn-outline-primary"
              }`}
              onClick={() => setSelectedLang("English")}
            >
              English Notes
            </button>
            <button
              type="button"
              className={`btn btn-sm px-3 fw-medium ${
                selectedLang === "Hindi" ? "btn-primary" : "btn-outline-primary"
              }`}
              onClick={() => setSelectedLang("Hindi")}
            >
              हिंदी नोट्स (Hindi)
            </button>
          </div>
        </div>

        {/* Sample Notes Cards (Crawlable by Google Bot) */}
        <div className="row g-4 mb-5">
          {sampleNotes.map((note) => (
            <div key={note.id} className="col-lg-4">
              <article className="card h-100 rounded-4 border-0 shadow-sm p-4 bg-body">
                <span className="small fw-semibold text-primary mb-2 d-block">
                  {note.subject}
                </span>
                <h3 className="h5 fw-bold mb-3">
                  {selectedLang === "English" ? note.titleEn : note.titleHi}
                </h3>
                <p className="text-muted small mb-3">
                  {selectedLang === "English" ? note.summaryEn : note.summaryHi}
                </p>
                <ul className="small text-body-secondary ps-3 mb-4 flex-grow-1">
                  {note.points.map((pt, i) => (
                    <li key={i} className="mb-2">
                      {pt}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className="btn btn-outline-primary btn-sm rounded-pill w-100 fw-medium"
                >
                  Generate Full Notes & MCQs →
                </Link>
              </article>
            </div>
          ))}
        </div>

        {/* SEO FAQ Section */}
        <div className="mx-auto mt-5 pt-4" style={{ maxWidth: "820px" }}>
          <h3 className="h4 fw-bold text-center mb-4">
            Frequently Asked Questions about EduAI Notes Maker
          </h3>
          <div className="accordion shadow-sm rounded-4 overflow-hidden" id="eduSeoFaq">
            {faqs.map((item, idx) => (
              <div className="accordion-item border-0 border-bottom" key={idx}>
                <h4 className="accordion-header">
                  <button
                    className={`accordion-button fw-semibold ${idx !== 0 ? "collapsed" : ""}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#faqCollapse${idx}`}
                  >
                    {item.q}
                  </button>
                </h4>
                <div
                  id={`faqCollapse${idx}`}
                  className={`accordion-collapse collapse ${idx === 0 ? "show" : ""}`}
                  data-bs-parent="#eduSeoFaq"
                >
                  <div className="accordion-body text-muted small lh-lg">
                    {item.a}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}