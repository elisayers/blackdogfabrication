const N8N_WEBHOOK_URL = "https://example.com/webhook/black-dog-fabrication-intake";
const N8N_WEBHOOK_IS_PLACEHOLDER =
  !N8N_WEBHOOK_URL || N8N_WEBHOOK_URL.includes("example.com");

document.addEventListener("DOMContentLoaded", () => {
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    initScrollAnimations();
    initParallax();
    initWipeScrubs();
  } else {
    initVanillaFallback();
  }

  initLeadSurvey();
});

function initScrollAnimations() {
  document.querySelectorAll(".cad-drawing-path").forEach((path) => {
    if (typeof path.getTotalLength !== "function") return;
    const length = path.getTotalLength();

    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;
    path.style.strokeOpacity = 0.15;

    gsap.to(path, {
      strokeDashoffset: 0,
      strokeOpacity: 0.8,
      ease: "power1.out",
      scrollTrigger: {
        trigger: path.closest("section") || path.closest(".cad-overlay-section") || path.closest(".hero"),
        start: "top 80%",
        end: "bottom 20%",
        scrub: true
      }
    });
  });

  document.querySelectorAll(".section-title-wrap, .fade-up-tech").forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          toggleActions: "play none none none"
        }
      }
    );
  });
}

function initParallax() {
  document.querySelectorAll(".parallax-cad-back").forEach((el) => {
    gsap.to(el, {
      yPercent: -15,
      ease: "none",
      scrollTrigger: {
        trigger: el.closest("section") || el.closest(".hero"),
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
  });

  const heroVisual = document.querySelector(".hero-visual");
  if (!heroVisual) return;

  const cadBack = heroVisual.querySelector(".parallax-cad-back");
  const imageFront = heroVisual.querySelector(".parallax-image-front");
  const statsOverlay = heroVisual.querySelector(".parallax-overlay-stats");

  heroVisual.addEventListener("mousemove", (e) => {
    const rect = heroVisual.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    if (cadBack) {
      gsap.to(cadBack, { x: x * 0.05, y: y * 0.05, duration: 0.8, ease: "power2.out" });
    }

    if (imageFront) {
      gsap.to(imageFront, { x: -x * 0.02, y: -y * 0.02, duration: 0.8, ease: "power2.out" });
    }

    if (statsOverlay) {
      gsap.to(statsOverlay, { x: x * 0.08, y: y * 0.08, duration: 0.8, ease: "power2.out" });
    }
  });

  heroVisual.addEventListener("mouseleave", () => {
    const layers = [cadBack, imageFront, statsOverlay].filter(Boolean);
    if (layers.length) {
      gsap.to(layers, { x: 0, y: 0, duration: 1, ease: "power2.out" });
    }
  });
}

function initWipeScrubs() {
  document.querySelectorAll(".reveal-container").forEach((container) => {
    const renderFront = container.querySelector(".render-frontend");
    const sliderBar = container.querySelector(".scrub-slider-bar");

    if (!renderFront || !sliderBar) return;

    gsap.fromTo(
      renderFront,
      { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
      {
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top 60%",
          end: "bottom 30%",
          scrub: true,
          onUpdate: (self) => {
            const pct = self.progress * 100;
            renderFront.style.clipPath = `polygon(${pct}% 0%, 100% 0%, 100% 100%, ${pct}% 100%)`;
            sliderBar.style.left = `${pct}%`;
          }
        }
      }
    );
  });
}

function initVanillaFallback() {
  window.addEventListener("scroll", () => {
    const vh = window.innerHeight;

    document.querySelectorAll(".reveal-container").forEach((container) => {
      const rect = container.getBoundingClientRect();
      const visibleRange = vh + rect.height;

      if (rect.top < vh && rect.top + rect.height > 0) {
        const progress = Math.max(0, Math.min(1, (vh - rect.top) / visibleRange));
        const pct = progress * 100;

        const renderFront = container.querySelector(".render-frontend");
        const sliderBar = container.querySelector(".scrub-slider-bar");

        if (renderFront && sliderBar) {
          renderFront.style.clipPath = `polygon(${pct}% 0%, 100% 0%, 100% 100%, ${pct}% 100%)`;
          sliderBar.style.left = `${pct}%`;
        }
      }
    });

    document.querySelectorAll(".cad-drawing-path").forEach((path) => {
      const rect = path.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        path.style.strokeDashoffset = "0";
        path.style.strokeOpacity = "0.7";
      }
    });
  });
}

function initLeadSurvey() {
  const modalOverlay = document.getElementById("surveyModal");
  const drawer = document.getElementById("surveyDrawer");
  const closeBtn = document.getElementById("closeSurveyBtn");
  const openButtons = document.querySelectorAll(".open-survey-btn");
  const leadForm = document.getElementById("leadForm");
  const surveySuccess = document.getElementById("surveySuccess");
  const surveyTitle = document.getElementById("survey-title");
  const firstFocusSelector = "#projectType, #leadLocation, input, select, textarea, button";
  let lastFocusedElement = null;

  if (!modalOverlay || !drawer || !leadForm) return;

  if (surveyTitle) {
    surveyTitle.textContent = "Start Your Project Intake";
  }

  const headerCopy = closeBtn?.previousElementSibling?.querySelector("p");
  if (headerCopy) {
    headerCopy.textContent = "Clear scope helps us prepare a better first call.";
  }

  renderLeadForm(leadForm);
  hydrateSuccessPanel(surveySuccess);

  const statusEl = document.getElementById("surveyStatus");
  const successNoteEl = document.getElementById("surveySuccessNote");
  const leadIdVal = document.getElementById("leadIdVal");
  const successCloseBtn = document.getElementById("successCloseBtn");

  function openSurvey(e) {
    if (e) e.preventDefault();
    lastFocusedElement = document.activeElement;
    modalOverlay.classList.add("active");
    document.body.style.overflow = "hidden";

    leadForm.style.display = "block";
    surveySuccess.style.display = "none";
    setStatus(statusEl, "", true);

    const firstFocusable = drawer.querySelector(firstFocusSelector);
    if (firstFocusable) firstFocusable.focus();
  }

  function closeSurvey() {
    modalOverlay.classList.remove("active");
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  openButtons.forEach((btn) => btn.addEventListener("click", openSurvey));
  if (closeBtn) closeBtn.addEventListener("click", closeSurvey);
  if (successCloseBtn) successCloseBtn.addEventListener("click", closeSurvey);

  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeSurvey();
  });

  document.addEventListener("keydown", (e) => {
    if (!modalOverlay.classList.contains("active")) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeSurvey();
      return;
    }

    if (e.key !== "Tab") return;

    const focusable = drawer.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  leadForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    setStatus(statusEl, "", true);

    const inquiryId = createInquiryId();
    const payload = buildLeadPayload(leadForm, inquiryId);

    try {
      localStorage.setItem("latestLeadSubmission", JSON.stringify(payload));

      if (!N8N_WEBHOOK_IS_PLACEHOLDER) {
        const response = await fetch(N8N_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`Webhook returned ${response.status}`);
        }

        if (successNoteEl) {
          successNoteEl.textContent = "The intake payload was sent to the configured project workflow.";
        }
      } else if (successNoteEl) {
        successNoteEl.textContent =
          "A review copy was saved in this browser. Replace the placeholder webhook URL in js/main.js when the n8n workflow is ready.";
      }

      if (leadIdVal) {
        leadIdVal.textContent = inquiryId;
      }

      leadForm.style.display = "none";
      surveySuccess.style.display = "block";
      leadForm.reset();
    } catch (error) {
      console.error("Unable to capture project intake:", error);
      setStatus(
        statusEl,
        "We could not package the intake just now. Please review the form and try again.",
        false
      );
    }
  });
}

function renderLeadForm(form) {
  form.innerHTML = `
    <div class="survey-intro">
      <p class="survey-helper">Share the basics and we will package the request into a structured handoff for review.</p>
    </div>

    <div class="survey-field-grid">
      <div class="survey-field">
        <label for="projectType">Project Type</label>
        <select id="projectType" name="projectType" required>
          <option value="" disabled selected>Select project type</option>
          <option value="Custom home">Custom home</option>
          <option value="Remodel or addition">Remodel or addition</option>
          <option value="Hospitality or commercial">Hospitality or commercial</option>
          <option value="Furniture commission">Furniture commission</option>
          <option value="Trade partner inquiry">Trade partner inquiry</option>
        </select>
      </div>

      <div class="survey-field">
        <label for="leadLocation">Project Location</label>
        <input type="text" id="leadLocation" name="location" placeholder="City or project site" required />
      </div>

      <div class="survey-field">
        <label for="dimensions">Approximate Size</label>
        <input type="text" id="dimensions" name="dimensions" placeholder="Door opening, table size, room wall, or rough bounds" required />
      </div>

      <div class="survey-field">
        <label for="timeline">Target Timing</label>
        <select id="timeline" name="timeline" required>
          <option value="" disabled selected>Select timing</option>
          <option value="Ready now">Ready now</option>
          <option value="Within 1 to 3 months">Within 1 to 3 months</option>
          <option value="Within 3 to 6 months">Within 3 to 6 months</option>
          <option value="More than 6 months out">More than 6 months out</option>
          <option value="Just gathering information">Just gathering information</option>
        </select>
      </div>

      <div class="survey-field">
        <label for="budgetRange">Budget Range</label>
        <select id="budgetRange" name="budgetRange" required>
          <option value="" disabled selected>Select budget range</option>
          <option value="Under 10k">Under 10k</option>
          <option value="10k to 25k">10k to 25k</option>
          <option value="25k to 50k">25k to 50k</option>
          <option value="50k to 100k">50k to 100k</option>
          <option value="100k plus">100k plus</option>
        </select>
      </div>

      <div class="survey-field">
        <label for="designStage">Design Stage</label>
        <select id="designStage" name="designStage" required>
          <option value="" disabled selected>Select design stage</option>
          <option value="Concept only">Concept only</option>
          <option value="Plans in progress">Plans in progress</option>
          <option value="Pricing set requested">Pricing set requested</option>
          <option value="Ready for shop review">Ready for shop review</option>
        </select>
      </div>
    </div>

    <fieldset class="survey-fieldset">
      <legend>What are you interested in?</legend>
      <div class="survey-checklist">
        <label class="survey-check-item"><input type="checkbox" name="serviceInterest" value="Pivot door" /> <span>Pivot door</span></label>
        <label class="survey-check-item"><input type="checkbox" name="serviceInterest" value="Dining table" /> <span>Dining table</span></label>
        <label class="survey-check-item"><input type="checkbox" name="serviceInterest" value="Credenza or storage" /> <span>Credenza or storage</span></label>
        <label class="survey-check-item"><input type="checkbox" name="serviceInterest" value="Built-in or casework review" /> <span>Built-in or casework review</span></label>
        <label class="survey-check-item"><input type="checkbox" name="serviceInterest" value="Trade partner coordination" /> <span>Trade partner coordination</span></label>
      </div>
    </fieldset>

    <div class="survey-field-grid">
      <div class="survey-field">
        <label for="leadName">Name</label>
        <input type="text" id="leadName" name="name" placeholder="Your name" required />
      </div>

      <div class="survey-field">
        <label for="leadEmail">Email</label>
        <input type="email" id="leadEmail" name="email" placeholder="Your email" required />
      </div>

      <div class="survey-field">
        <label for="leadPhone">Phone</label>
        <input type="tel" id="leadPhone" name="phone" placeholder="Your phone number" required />
      </div>

      <div class="survey-field">
        <label for="tradeRole">Your Role</label>
        <select id="tradeRole" name="tradeRole">
          <option value="" selected>Choose role</option>
          <option value="Owner">Owner</option>
          <option value="Architect">Architect</option>
          <option value="Builder or GC">Builder or GC</option>
          <option value="Interior designer">Interior designer</option>
          <option value="Purchasing or operations">Purchasing or operations</option>
        </select>
      </div>
    </div>

    <fieldset class="survey-fieldset">
      <legend>Project handoff notes</legend>
      <div class="survey-checklist">
        <label class="survey-check-item"><input type="checkbox" id="tradePartner" name="flags" value="Trade partner involved" /> <span>Trade partner already involved</span></label>
        <label class="survey-check-item"><input type="checkbox" name="flags" value="Plans or elevations available" /> <span>Plans or elevations available</span></label>
        <label class="survey-check-item"><input type="checkbox" name="flags" value="Site photos available" /> <span>Site photos available</span></label>
        <label class="survey-check-item"><input type="checkbox" name="flags" value="Needs finish guidance" /> <span>Needs finish guidance</span></label>
      </div>
    </fieldset>

    <div class="survey-field">
      <label for="projectNotes">Project Notes</label>
      <textarea id="projectNotes" name="projectNotes" rows="5" placeholder="Tell us what is being built, any site constraints, finish direction, or what you need from the first call." required></textarea>
    </div>

    <p id="surveyStatus" class="survey-status" hidden></p>

    <div class="survey-footer" style="padding: 1.5rem 0 0; border-top: 1px solid var(--border-light); margin-top: 1.5rem;">
      <button type="submit" class="btn btn-accent" style="width: 100%; text-align: center; justify-content: center;">Send Project Intake</button>
    </div>
  `;
}

function hydrateSuccessPanel(panel) {
  if (!panel) return;

  panel.innerHTML = `
    <div class="success-icon" style="font-size: 3rem; color: var(--accent-copper); margin-bottom: 1.5rem;">&checkmark;</div>
    <h3 style="font-family: var(--font-display); font-size: 1.5rem; margin-bottom: 1rem;">Project Intake Captured</h3>
    <p style="font-family: var(--font-body); font-size: 0.95rem; line-height: 1.6; margin-bottom: 2rem;">
      Your intake has been packaged into a structured project handoff for review.
    </p>
    <div class="lead-id-box" style="background: var(--bg-secondary); border: 1px solid var(--border-light); padding: 1rem; font-family: var(--font-technical); margin-bottom: 2.5rem;">
      <span style="font-size: 0.65rem; color: var(--text-light); display: block; margin-bottom: 0.25rem; text-transform: uppercase;">Project Intake Code</span>
      <span id="leadIdVal" style="font-size: 1.15rem; color: var(--accent-copper); font-weight: bold; letter-spacing: 2px;">BDF-XXXXX</span>
    </div>
    <p id="surveySuccessNote" class="survey-success-note">A review copy was also saved in this browser for testing and handoff.</p>
    <button id="successCloseBtn" class="btn btn-outline" style="width: 100%; text-align: center; justify-content: center;">Return to Project</button>
  `;
}

function buildLeadPayload(form, inquiryId) {
  const formData = new FormData(form);
  const raw = {};

  for (const [key, value] of formData.entries()) {
    if (Object.prototype.hasOwnProperty.call(raw, key)) {
      raw[key] = Array.isArray(raw[key]) ? [...raw[key], value] : [raw[key], value];
    } else {
      raw[key] = value;
    }
  }

  const pageTitle = document.title;
  const path = window.location.pathname || "index.html";
  const lastSegment = path.split("/").filter(Boolean).pop() || "index.html";
  const pageLabel = lastSegment.replace(".html", "") || "home";

  return {
    meta: {
      inquiryId,
      source: "black-dog-fabrication-site",
      sourcePage: pageLabel,
      pageTitle,
      submittedAt: new Date().toISOString(),
      webhookMode: N8N_WEBHOOK_IS_PLACEHOLDER ? "placeholder" : "live",
      userAgent: navigator.userAgent
    },
    contact: {
      name: getString(formData, "name"),
      email: getString(formData, "email"),
      phone: getString(formData, "phone"),
      role: getString(formData, "tradeRole")
    },
    project: {
      type: getString(formData, "projectType"),
      location: getString(formData, "location"),
      dimensions: getString(formData, "dimensions"),
      timeline: getString(formData, "timeline"),
      budgetRange: getString(formData, "budgetRange"),
      designStage: getString(formData, "designStage"),
      services: formData.getAll("serviceInterest"),
      notes: getString(formData, "projectNotes")
    },
    flags: formData.getAll("flags"),
    raw
  };
}

function getString(formData, key) {
  return String(formData.get(key) || "").trim();
}

function createInquiryId() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let suffix = "";

  for (let i = 0; i < 5; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return `BDF-${suffix}`;
}

function setStatus(el, message, hidden) {
  if (!el) return;
  el.hidden = hidden;
  el.textContent = message;
}
