const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const { databaseFile } = require("../config");

fs.mkdirSync(path.dirname(databaseFile), { recursive: true });

const db = new DatabaseSync(databaseFile);

db.exec(`
  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS banner_content (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    eyebrow TEXT NOT NULL,
    heading TEXT NOT NULL,
    description TEXT NOT NULL,
    primary_cta_label TEXT NOT NULL,
    primary_cta_href TEXT NOT NULL,
    secondary_cta_label TEXT NOT NULL,
    secondary_cta_href TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

const bannerCount = db.prepare("SELECT COUNT(*) AS count FROM banner_content").get();

if (!bannerCount || bannerCount.count === 0) {
  db.prepare(`
    INSERT INTO banner_content (
      id,
      eyebrow,
      heading,
      description,
      primary_cta_label,
      primary_cta_href,
      secondary_cta_label,
      secondary_cta_href,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    1,
    "Next.js frontend + Node backend",
    "Turn quiet traffic into real conversations.",
    "This demo uses a standard split: the form UI lives in the Next.js frontend, while submissions and reusable content are managed in the backend with SQLite.",
    "Start your request",
    "#contact-form",
    "See saved submissions",
    "/submissions",
    new Date().toISOString(),
  );
}

module.exports = db;
