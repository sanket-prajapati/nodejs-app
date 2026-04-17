"use client";

import { useEffect, useRef, useState } from "react";

const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";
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
  const recaptchaSlotRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [formData, setFormData] = useState(emptyForm);
  const [status, setStatus] = useState({
    tone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedEndpoint, setSelectedEndpoint] = useState("/api/contact");

  useEffect(() => {
    if (!recaptchaEnabled || typeof window === "undefined") {
      return undefined;
    }

    function renderWidget() {
      if (
        !window.grecaptcha ||
        !recaptchaSlotRef.current ||
        widgetIdRef.current !== null
      ) {
        return;
      }

      widgetIdRef.current = window.grecaptcha.render(recaptchaSlotRef.current, {
        sitekey: recaptchaSiteKey,
        theme: "light",
      });
    }

    if (window.grecaptcha) {
      renderWidget();
      return undefined;
    }

    const script = document.createElement("script");
    script.src =
      "https://www.google.com/recaptcha/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = renderWidget;
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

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
    setIsSubmitting(true);
    setStatus({
      tone: "submitting",
      message: "Submitting your request...",
    });

    const recaptchaToken =
      recaptchaEnabled &&
      widgetIdRef.current !== null &&
      typeof window.grecaptcha?.getResponse === "function"
        ? window.grecaptcha.getResponse(widgetIdRef.current)
        : "";

    try {
      const response = await fetch(selectedEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          recaptchaToken,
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
      if (
        recaptchaEnabled &&
        widgetIdRef.current !== null &&
        typeof window.grecaptcha?.reset === "function"
      ) {
        window.grecaptcha.reset(widgetIdRef.current);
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

      <div className="recaptcha-slot" ref={recaptchaSlotRef} />
      <p className="helper-text">
        {recaptchaEnabled
          ? "Complete the reCAPTCHA challenge before submitting."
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
