import Link from "next/link";

import LeadForm from "../components/LeadForm";

const backendUrl = process.env.BACKEND_INTERNAL_URL || "http://localhost:3001";
const backendPublicUrl =
  process.env.NEXT_PUBLIC_BACKEND_PUBLIC_URL || backendUrl;

const fallbackBanner = {
  eyebrow: "Next.js frontend + Node backend",
  heading: "Turn quiet traffic into real conversations.",
  description:
    "This demo uses a standard split: the form UI lives in the Next.js frontend, while submissions and reusable content are managed in the backend with SQLite.",
  primaryCtaLabel: "Start your request",
  primaryCtaHref: "#contact-form",
  secondaryCtaLabel: "See saved submissions",
  secondaryCtaHref: "/submissions",
};

async function getBannerContent() {
  try {
    const response = await fetch(`${backendUrl}/api/banner`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return fallbackBanner;
    }

    const result = await response.json();
    return result.banner || fallbackBanner;
  } catch (_error) {
    return fallbackBanner;
  }
}

export default async function HomePage() {
  const banner = await getBannerContent();

  return (
    <main className="page-shell">
      <header className="hero">
        <nav className="topbar">
          <span className="brand">Northstar Studio</span>
          <div className="nav-links">
            <Link href="/submissions">View submissions</Link>
            <a href="#contact-form">Talk to us</a>
            <a href={`${backendPublicUrl}/cms/banner`} rel="noreferrer">
              Open banner CMS
            </a>
          </div>
        </nav>

        <div className="hero-grid">
          <section className="hero-copy">
            <p className="eyebrow">{banner.eyebrow}</p>
            <h1>{banner.heading}</h1>
            <p className="hero-text">
              {banner.description}
            </p>

            <div className="hero-actions">
              <a className="cta-button" href={banner.primaryCtaHref}>
                {banner.primaryCtaLabel}
              </a>
              <a className="secondary-link" href={banner.secondaryCtaHref}>
                {banner.secondaryCtaLabel}
              </a>
            </div>

            <p className="hero-note">
              Edit this banner from the backend at
              {" "}
              <code>/cms/banner</code>, save to SQLite, and the frontend will
              pick it up from
              {" "}
              <code>GET /api/banner</code>.
            </p>
          </section>

          <aside className="hero-card">
            <p className="card-kicker">Project structure</p>
            <ul className="feature-list">
              <li>`frontend/app` for pages and global styles</li>
              <li>`frontend/components` for form UI logic</li>
              <li>`backend/src/routes` for API endpoints</li>
              <li>`backend/data/app.db` for SQLite data storage</li>
              <li>`/cms/banner` for backend-managed banner content</li>
            </ul>
          </aside>
        </div>
      </header>

      <section className="content-band">
        <div className="band-copy">
          <p className="section-label">How the flow works</p>
          <h2>Submit from the frontend, manage content from the backend.</h2>
          <p>
            Contact form submissions and CMS banner content are both stored in
            SQLite. The admin form writes into the backend database, the API
            reads from it, and the Next.js frontend renders the latest data.
          </p>
        </div>
      </section>

      <section className="form-section" id="contact-form">
        <div className="form-heading">
          <p className="section-label">Contact form</p>
          <h2>Tell us what you need.</h2>
          <p>
            This form now saves directly into SQLite through the local Express
            API, and the saved entries can be reviewed from the submissions
            screen.
          </p>
        </div>

        <LeadForm />
      </section>
    </main>
  );
}
