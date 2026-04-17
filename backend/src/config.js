const path = require("path");

const port = Number(process.env.BACKEND_PORT || process.env.PORT || 3001);
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
const recaptchaSiteKey = process.env.RECAPTCHA_SITE_KEY?.trim() || "";
const recaptchaEnabled = Boolean(recaptchaSiteKey);
const databaseFile = path.join(__dirname, "..", "data", "app.db");

module.exports = {
  port,
  frontendOrigin,
  recaptchaSiteKey,
  recaptchaEnabled,
  databaseFile,
};
