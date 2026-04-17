const { randomUUID } = require("crypto");
const express = require("express");

const { recaptchaEnabled, recaptchaSiteKey } = require("../config");
const {
  getAllSubmissions,
  saveSubmission,
} = require("../services/submissionStore");
const { getBannerContent } = require("../services/bannerStore");

const router = express.Router();

function normalizeLeadPayload(body = {}) {
  const { fullName, email, company, message, recaptchaToken } = body;

  return {
    fullName: typeof fullName === "string" ? fullName.trim() : "",
    email: typeof email === "string" ? email.trim() : "",
    company: typeof company === "string" ? company.trim() : "",
    message: typeof message === "string" ? message.trim() : "",
    recaptchaToken:
      typeof recaptchaToken === "string" ? recaptchaToken.trim() : "",
  };
}

function validateLeadPayload(payload) {
  if (!payload.fullName || !payload.email || !payload.message) {
    return {
      status: 400,
      body: {
        ok: false,
        message: "Please complete full name, email, and project details.",
      },
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return {
      status: 400,
      body: {
        ok: false,
        message: "Please provide a valid email address.",
      },
    };
  }

  return null;
}

router.get("/health", (_req, res) => {
  res.status(200).json({
    ok: true,
    message: "Backend API is running.",
    recaptchaEnabled,
    recaptchaSiteKey,
    storage: "backend/data/app.db",
  });
});

router.get("/banner", async (_req, res, next) => {
  try {
    const banner = await getBannerContent();
    res.status(200).json({
      ok: true,
      banner,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/submissions", async (_req, res, next) => {
  try {
    const submissions = await getAllSubmissions();
    res.status(200).json({
      ok: true,
      submissions,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/demo/contact-400", (_req, res) => {
  res.status(400).json({
    ok: false,
    message: "Demo 400 response: validation failed on purpose.",
  });
});

router.post("/demo/contact-403", (_req, res) => {
  res.status(403).json({
    ok: false,
    message: "Demo 403 response: forbidden on purpose.",
  });
});

router.post("/demo/contact-429", (_req, res) => {
  res.status(429).json({
    ok: false,
    message: "Demo 429 response: rate limit hit on purpose.",
  });
});

router.post("/demo/contact-500", (_req, res) => {
  res.status(500).json({
    ok: false,
    message: "Demo 500 response: server error on purpose.",
  });
});

router.post("/contact", async (req, res, next) => {
  console.log("Received contact form submission:", req.body);
  const payload = normalizeLeadPayload(req.body);
  const validationError = validateLeadPayload(payload);
  // console.log("Received contact form submission:", req);

  if (validationError) {
    return res.status(validationError.status).json(validationError.body);
  }

  if (recaptchaEnabled && !payload.recaptchaToken) {
    return res.status(403).json({
      ok: false,
      message: "Please complete the reCAPTCHA challenge.",
    });
  }

  try {
    const submission = {
      id: randomUUID(),
      fullName: payload.fullName,
      email: payload.email,
      company: payload.company,
      message: payload.message,
      createdAt: new Date().toISOString(),
    };

    await saveSubmission(submission);

    res.status(200).json({
      ok: true,
      message: "Thanks, your form was submitted successfully.",
      submission,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
