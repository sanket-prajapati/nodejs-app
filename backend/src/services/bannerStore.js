const db = require("./database");

function mapBannerRow(row) {
  if (!row) {
    return null;
  }

  return {
    eyebrow: row.eyebrow,
    heading: row.heading,
    description: row.description,
    primaryCtaLabel: row.primary_cta_label,
    primaryCtaHref: row.primary_cta_href,
    secondaryCtaLabel: row.secondary_cta_label,
    secondaryCtaHref: row.secondary_cta_href,
    updatedAt: row.updated_at,
  };
}

async function getBannerContent() {
  const row = db
    .prepare("SELECT * FROM banner_content WHERE id = 1")
    .get();

  return mapBannerRow(row);
}

async function saveBannerContent(banner) {
  const updatedAt = new Date().toISOString();

  db.prepare(`
    UPDATE banner_content
    SET
      eyebrow = ?,
      heading = ?,
      description = ?,
      primary_cta_label = ?,
      primary_cta_href = ?,
      secondary_cta_label = ?,
      secondary_cta_href = ?,
      updated_at = ?
    WHERE id = 1
  `).run(
    banner.eyebrow,
    banner.heading,
    banner.description,
    banner.primaryCtaLabel,
    banner.primaryCtaHref,
    banner.secondaryCtaLabel,
    banner.secondaryCtaHref,
    updatedAt,
  );

  return getBannerContent();
}

module.exports = {
  getBannerContent,
  saveBannerContent,
};
