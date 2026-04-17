"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch (_error) {
    return value;
  }
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [status, setStatus] = useState("Loading saved submissions...");

  useEffect(() => {
    let active = true;

    async function loadSubmissions() {
      try {
        const response = await fetch("/api/submissions", {
          cache: "no-store",
        });
        const result = await response.json();
        // console.log("Submissions API response:", result);

        if (!active) {
          return;
        }

        if (!response.ok) {
          setStatus(result.message || "Could not load submissions.");
          return;
        }

        setSubmissions(result.submissions || []);
        setStatus("");
      } catch (_error) {
        if (active) {
          setStatus("Could not reach the backend API.");
        }
      }
    }

    loadSubmissions();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page-shell submissions-page">
      <nav className="topbar">
        <span className="brand">Saved submissions</span>
        <div className="nav-links">
          <Link href="/">Back to form</Link>
        </div>
      </nav>

      <section className="content-band">
        <div className="band-copy">
          <p className="section-label">Backend storage</p>
          <h2>Everything submitted locally appears here.</h2>
          <p>
            The backend writes successful requests into
            `backend/data/app.db` using SQLite. This page reads live data from
            `GET /api/submissions`.
          </p>
        </div>
      </section>

      {status ? <p className="status-banner">{status}</p> : null}

      <section className="submissions-grid">
        {submissions.length === 0 ? (
          <article className="submission-card">
            <h3>No submissions yet</h3>
            <p>Submit the form once and refresh this page to see stored data.</p>
          </article>
        ) : (
          submissions.map((submission) => (
            <article className="submission-card" key={submission.id}>
              <div className="submission-meta">
                <span>{submission.fullName}</span>
                <span>{formatDate(submission.createdAt)}</span>
              </div>
              <p className="submission-email">{submission.email}</p>
              <p className="submission-company">
                {submission.company || "No company provided"}
              </p>
              <p>{submission.message}</p>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
