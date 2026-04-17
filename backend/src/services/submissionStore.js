const db = require("./database");

async function getAllSubmissions() {
  const rows = db
    .prepare(`
      SELECT
        id,
        full_name AS fullName,
        email,
        company,
        message,
        created_at AS createdAt
      FROM submissions
      ORDER BY datetime(created_at) DESC
    `)
    .all();

  return rows;
}

async function saveSubmission(submission) {
  db.prepare(`
    INSERT INTO submissions (id, full_name, email, company, message, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    submission.id,
    submission.fullName,
    submission.email,
    submission.company,
    submission.message,
    submission.createdAt,
  );

  return submission;
}

module.exports = {
  getAllSubmissions,
  saveSubmission,
};
