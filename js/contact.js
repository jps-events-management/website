/* ==========================================================================
   JPS Event Management - WhatsApp Enquiry Form
   ========================================================================== */

// The configured JPS number; it is normalized to international digits for wa.me.
const JPS_WHATSAPP_NUMBER = "+91 79043 34281";

document.addEventListener("DOMContentLoaded", () => {
  const forms = document.querySelectorAll(".jps-enquiry-form");

  forms.forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      handleEnquirySubmit(form);
    });

    form.addEventListener("input", (event) => {
      if (event.target && event.target.hasAttribute("aria-invalid")) {
        event.target.removeAttribute("aria-invalid");
      }

      const statusEl = form.querySelector(".form-status");
      if (statusEl && statusEl.classList.contains("is-error")) {
        showFormStatus(statusEl, "", "");
      }
    });
  });
});

/**
 * Validates enquiry fields and opens a pre-filled WhatsApp chat.
 * @param {HTMLFormElement} form
 */
function handleEnquirySubmit(form) {
  const statusEl = form.querySelector(".form-status");
  const nameField = form.querySelector('[name="name"]');
  const phoneField = form.querySelector('[name="phone"]');
  if (!nameField || !phoneField) {
    showFormStatus(
      statusEl,
      "is-error",
      "The enquiry form is missing a required name or phone field. Please contact JPS directly."
    );
    return;
  }

  const requiredFields = Array.from(form.querySelectorAll("[required]"));
  const missingField = requiredFields.find(
    (field) => !String(field.value || "").trim()
  );

  if (missingField) {
    missingField.setAttribute("aria-invalid", "true");
    showFormStatus(
      statusEl,
      "is-error",
      "Please complete all required fields before continuing."
    );
    missingField.focus();
    return;
  }

  const getValue = (...names) => {
    for (const name of names) {
      const field = form.querySelector(`[name="${name}"]`);
      if (field && String(field.value || "").trim()) {
        return String(field.value).trim();
      }
    }

    return "";
  };

  const phone = getValue("phone");
  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    const phoneField = form.querySelector('[name="phone"]');
    if (phoneField) {
      phoneField.setAttribute("aria-invalid", "true");
      phoneField.focus();
    }
    showFormStatus(
      statusEl,
      "is-error",
      "Please enter a valid phone number with 7 to 15 digits."
    );
    return;
  }

  const email = getValue("email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const emailField = form.querySelector('[name="email"]');
    if (emailField) {
      emailField.setAttribute("aria-invalid", "true");
      emailField.focus();
    }
    showFormStatus(statusEl, "is-error", "Please enter a valid email address.");
    return;
  }

  const whatsappNumber = JPS_WHATSAPP_NUMBER.replace(/\D/g, "");
  if (!/^\d{8,15}$/.test(whatsappNumber)) {
    showFormStatus(
      statusEl,
      "is-error",
      "WhatsApp is not configured yet. Add JPS's international WhatsApp number in js/contact.js."
    );
    return;
  }

  const fields = [
    ["Full Name", getValue("name")],
    ["Phone Number", phone],
    ["Email Address", email],
    ["Event Type", getValue("function_type", "event_type")],
    ["Event Date", getValue("function_date", "event_date", "date")],
    ["Event Location", getValue("event_location", "location", "venue")],
    ["Number of Guests", getValue("guests")],
    ["Event Time", getValue("function_time", "event_time")],
    ["Message / Requirements", getValue("requirements", "message")]
  ];

  const messageLines = [
    "Hello JPS Event Management,",
    "",
    "I would like to enquire about your event services:",
    "",
    ...fields
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`),
    "",
    "Please contact me to discuss availability and pricing."
  ];
  const whatsappUrl =
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(messageLines.join("\n"))}`;
  const whatsappWindow = window.open(whatsappUrl, "_blank");

  if (!whatsappWindow) {
    showFormStatus(
      statusEl,
      "is-error",
      "Your browser blocked the WhatsApp tab. Allow pop-ups for this site and try again."
    );
    return;
  }

  whatsappWindow.opener = null;
  showFormStatus(
    statusEl,
    "is-info",
    "WhatsApp opened with your enquiry. Review the message and press Send to submit it."
  );
}

/**
 * Updates the inline, accessible form status.
 * @param {HTMLElement | null} element
 * @param {string} stateClass
 * @param {string} message
 */
function showFormStatus(element, stateClass, message) {
  if (!element) return;
  element.className = stateClass ? `form-status ${stateClass}` : "form-status";
  element.textContent = message;
}
