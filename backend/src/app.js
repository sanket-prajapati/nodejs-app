const express = require("express");

const { frontendOrigin } = require("./config");
const cmsRoutes = require("./routes/cmsRoutes");
const contactRoutes = require("./routes/contactRoutes");

const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", frontendOrigin);
  res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  return next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", contactRoutes);
app.use("/cms", cmsRoutes);

app.use((error, _req, res, _next) => {
  console.error("Backend error:", error);
  res.status(500).json({
    ok: false,
    message: "Unexpected server error.",
  });
});

module.exports = app;
