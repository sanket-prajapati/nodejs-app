"use client";

import { useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";

const recaptchaSiteKey =
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "";
const recaptchaEnabled = Boolean(recaptchaSiteKey);

const demoPrefill = {
  fullName: "Avery Morgan",
  email: "avery@example.com",
  company: "Northstar Studio",
  message:
    "We want to test the landing page form flow before wiring it to AWS API Gateway and Lambda.",
};

const demoEndpoints = [
  { label: "Local success", value: "/api/contact" },
  { label: "Demo 400", value: "/api/demo/contact-400" },
  { label: "Demo 403", value: "/api/demo/contact-403" },
  { label: "Demo 429", value: "/api/demo/contact-429" },
  { label: "Demo 500", value: "/api/demo/contact-500" },
];

const emptyForm = {
  fullName: "",
  email: "",
  company: "",
  message: "",
};

export default function LeadForm() {
  const recaptchaRef = useRef(null);
  const [formData, setFormData] = useState(emptyForm);
  const [captchaValue, setCaptchaValue] = useState("");
  const [status, setStatus] = useState({
    tone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedEndpoint, setSelectedEndpoint] = useState("/api/contact");

  function updateField(event) {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function fillDemoData() {
    setFormData(demoPrefill);
    setStatus({
      tone: "submitting",
      message: "Demo data added. You can submit now.",
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (recaptchaEnabled && !captchaValue) {
      setStatus({
        tone: "error",
        message: "Please complete the visible reCAPTCHA challenge.",
      });
      return;
    }

    setIsSubmitting(true);
    setStatus({
      tone: "submitting",
      message: "Submitting your request...",
    });

    try {
      const response = await fetch(selectedEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          recaptchaToken: captchaValue,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus({
          tone: "error",
          message: result.message || "Something went wrong. Please try again.",
        });
        return;
      }

      setFormData(emptyForm);
      setCaptchaValue("");
      if (recaptchaEnabled && recaptchaRef.current) {
        recaptchaRef.current.reset();
      }
      setStatus({
        tone: "success",
        message:
          result.message || "Thanks, your form was submitted successfully.",
      });
    } catch (_error) {
      setStatus({
        tone: "error",
        message: "We could not reach the backend API.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="demo-panel">
        <div className="demo-panel-copy">
          <strong>
            {recaptchaEnabled ? "Production mode" : "Demo mode is on"}
          </strong>
          <p>
            {recaptchaEnabled
              ? "reCAPTCHA is enabled from NEXT_PUBLIC_RECAPTCHA_SITE_KEY."
              : "reCAPTCHA is disabled until you add a real site key. Local demo endpoints are ready for testing."}
          </p>
        </div>

        <div className="demo-controls">
          <button
            className="demo-button"
            onClick={fillDemoData}
            type="button"
          >
            Fill demo data
          </button>

          <label className="field demo-endpoint-field">
            <span>Test endpoint</span>
            <select
              disabled={recaptchaEnabled}
              onChange={(event) => setSelectedEndpoint(event.target.value)}
              value={selectedEndpoint}
            >
              {demoEndpoints.map((endpoint) => (
                <option key={endpoint.value} value={endpoint.value}>
                  {endpoint.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="field-grid">
        <label className="field">
          <span>Full name</span>
          <input
            name="fullName"
            onChange={updateField}
            placeholder="Avery Morgan"
            required
            value={formData.fullName}
          />
        </label>

        <label className="field">
          <span>Email</span>
          <input
            name="email"
            onChange={updateField}
            placeholder="avery@company.com"
            required
            type="email"
            value={formData.email}
          />
        </label>

        <label className="field">
          <span>Company</span>
          <input
            name="company"
            onChange={updateField}
            placeholder="Northstar Studio"
            value={formData.company}
          />
        </label>

        <label className="field field-wide">
          <span>Project details</span>
          <textarea
            name="message"
            onChange={updateField}
            placeholder="Tell us about your timeline, goals, and what you want this form flow to do."
            required
            rows="5"
            value={formData.message}
          />
        </label>
      </div>

      <div className="recaptcha-slot">
        {recaptchaEnabled ? (
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={recaptchaSiteKey}
            onChange={(value) => setCaptchaValue(value || "")}
            onExpired={() => setCaptchaValue("")}
            onErrored={() => {
              setCaptchaValue("");
              setStatus({
                tone: "error",
                message:
                  "The reCAPTCHA widget could not load correctly. Please refresh and try again.",
              });
            }}
          />
        ) : null}
      </div>
      <p className="helper-text">
        {recaptchaEnabled
          ? "Complete the visible reCAPTCHA challenge before submitting."
          : "No reCAPTCHA key is configured yet, so local submissions are allowed without it."}
      </p>

      <div className="form-actions">
        <button className="submit-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Sending..." : "Send request"}
        </button>
        <p className={`form-status ${status.tone ? `is-${status.tone}` : ""}`}>
          {status.message}
        </p>
      </div>
    </form>
  );
}
