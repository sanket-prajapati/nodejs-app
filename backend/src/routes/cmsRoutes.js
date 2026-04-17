const express = require("express");
const { frontendOrigin } = require("../config");

const {
  getBannerContent,
  saveBannerContent,
} = require("../services/bannerStore");

const router = express.Router();

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeBannerPayload(body = {}) {
  const pick = (value) => (typeof value === "string" ? value.trim() : "");

  return {
    eyebrow: pick(body.eyebrow),
    heading: pick(body.heading),
    description: pick(body.description),
    primaryCtaLabel: pick(body.primaryCtaLabel),
    primaryCtaHref: pick(body.primaryCtaHref),
    secondaryCtaLabel: pick(body.secondaryCtaLabel),
    secondaryCtaHref: pick(body.secondaryCtaHref),
  };
}

function validateBannerPayload(payload) {
  if (
    !payload.eyebrow ||
    !payload.heading ||
    !payload.description ||
    !payload.primaryCtaLabel ||
    !payload.primaryCtaHref ||
    !payload.secondaryCtaLabel ||
    !payload.secondaryCtaHref
  ) {
    return {
      status: 400,
      message: "Please complete every banner field before saving.",
    };
  }

  return null;
}

function renderCmsPage({ banner, statusMessage = "", statusTone = "idle" }) {
  const toneStyles = {
    idle: "#475569",
    success: "#166534",
    error: "#b91c1c",
  };

  const statusColor = toneStyles[statusTone] || toneStyles.idle;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Banner CMS</title>
    <style>
      :root {
        color-scheme: light;
        font-family: Arial, sans-serif;
        background: #f8f4ea;
        color: #1f1b17;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        padding: 32px 16px;
        background:
          radial-gradient(circle at top left, rgba(238, 191, 105, 0.45), transparent 30%),
          linear-gradient(180deg, #f5e9d6 0%, #f3efe4 100%);
      }

      main {
        width: min(960px, 100%);
        margin: 0 auto;
        padding: 28px;
        border-radius: 28px;
        border: 1px solid rgba(31, 27, 23, 0.12);
        background: rgba(255, 250, 240, 0.9);
        box-shadow: 0 24px 60px rgba(47, 33, 18, 0.12);
      }

      h1 {
        margin: 0 0 12px;
        font-family: Georgia, serif;
        font-size: clamp(2.2rem, 5vw, 3.6rem);
        line-height: 1;
      }

      p {
        line-height: 1.6;
      }

      .meta {
        margin: 0 0 20px;
        color: #6b625b;
      }

      .status {
        margin: 0 0 20px;
        color: ${statusColor};
        font-weight: 700;
      }

      form {
        display: grid;
        gap: 16px;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      label {
        display: grid;
        gap: 8px;
        font-weight: 700;
      }

      input,
      textarea {
        width: 100%;
        padding: 14px 16px;
        border: 1px solid rgba(31, 27, 23, 0.16);
        border-radius: 16px;
        font: inherit;
        background: #fffaf0;
      }

      textarea {
        min-height: 140px;
        resize: vertical;
      }

      .full {
        grid-column: 1 / -1;
      }

      button,
      a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 48px;
        padding: 0 20px;
        border-radius: 999px;
        text-decoration: none;
        font-weight: 700;
      }

      button {
        border: none;
        cursor: pointer;
        color: #fff9f2;
        background: linear-gradient(135deg, #bf5b2c 0%, #8f3e18 100%);
      }

      .links {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }

      .ghost {
        border: 1px solid rgba(31, 27, 23, 0.12);
        color: inherit;
        background: #fffaf0;
      }

      @media (max-width: 720px) {
        .grid {
          grid-template-columns: 1fr;
        }

        main {
          padding: 22px;
        }
      }
    </style>
  </head>
  <body>
    <main>
      <p class="meta">Backend CMS powered by SQLite</p>
      <h1>Banner Content Editor</h1>
      <p>Update the homepage hero content here. The frontend fetches this banner from <code>GET /api/banner</code> and renders it dynamically.</p>
      <p class="status">${escapeHtml(statusMessage)}</p>

      <form method="post" action="/cms/banner">
        <div class="grid">
          <label>
            Eyebrow
            <input name="eyebrow" required value="${escapeHtml(banner.eyebrow)}" />
          </label>
          <label>
            Heading
            <input name="heading" required value="${escapeHtml(banner.heading)}" />
          </label>
          <label class="full">
            Description
            <textarea name="description" required>${escapeHtml(banner.description)}</textarea>
          </label>
          <label>
            Primary CTA label
            <input name="primaryCtaLabel" required value="${escapeHtml(banner.primaryCtaLabel)}" />
          </label>
          <label>
            Primary CTA href
            <input name="primaryCtaHref" required value="${escapeHtml(banner.primaryCtaHref)}" />
          </label>
          <label>
            Secondary CTA label
            <input name="secondaryCtaLabel" required value="${escapeHtml(banner.secondaryCtaLabel)}" />
          </label>
          <label>
            Secondary CTA href
            <input name="secondaryCtaHref" required value="${escapeHtml(banner.secondaryCtaHref)}" />
          </label>
        </div>

        <div class="links">
          <button type="submit">Save banner</button>
          <a class="ghost" href="${escapeHtml(frontendOrigin)}">Open frontend</a>
          <a class="ghost" href="/api/banner">View banner JSON</a>
        </div>
      </form>
    </main>
  </body>
</html>`;
}

router.get("/banner", async (req, res, next) => {
  try {
    const banner = await getBannerContent();
    const saved = req.query.saved === "1";
    const error = req.query.error || "";

    res.status(200).send(
      renderCmsPage({
        banner,
        statusMessage: error || (saved ? "Banner content saved successfully." : ""),
        statusTone: error ? "error" : saved ? "success" : "idle",
      }),
    );
  } catch (error) {
    next(error);
  }
});

router.post("/banner", async (req, res, next) => {
  const payload = normalizeBannerPayload(req.body);
  const validationError = validateBannerPayload(payload);

  if (validationError) {
    try {
      const banner = await getBannerContent();
      return res.status(validationError.status).send(
        renderCmsPage({
          banner: {
            ...banner,
            ...payload,
          },
          statusMessage: validationError.message,
          statusTone: "error",
        }),
      );
    } catch (error) {
      return next(error);
    }
  }

  try {
    await saveBannerContent(payload);
    return res.redirect("/cms/banner?saved=1");
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
