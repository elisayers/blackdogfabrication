document.addEventListener("DOMContentLoaded", () => {
  // Check if GSAP is available
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    initScrollAnimations();
    initParallax();
    initWipeScrubs();
  } else {
    // Vanilla JS fallback if GSAP fails to load
    initVanillaFallback();
  }

  initTaxCalculator();
  initLeadSurvey();
});

/* ==========================================================================
   1. GSAP SCROLL ANIMATIONS (CAD Drawing & SVG Lines)
   ========================================================================== */
function initScrollAnimations() {
  // Animate SVG CAD path drawing
  document.querySelectorAll(".cad-drawing-path").forEach((path) => {
    if (typeof path.getTotalLength !== "function") return;
    const length = path.getTotalLength();
    
    // Set initial dasharray and offset to path length (hidden)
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

  // Reveal headers and elements with technical fade-in
  document.querySelectorAll(".section-title-wrap, .fade-up-tech").forEach((el) => {
    gsap.fromTo(el, 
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

/* ==========================================================================
   2. PARALLAX EFFECTS
   ========================================================================== */
function initParallax() {
  // Scroll parallax for CAD grids and background graphics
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

  // Mouse move interactive parallax in the hero
  const heroVisual = document.querySelector(".hero-visual");
  if (heroVisual) {
    const cadBack = heroVisual.querySelector(".parallax-cad-back");
    const imageFront = heroVisual.querySelector(".parallax-image-front");
    const statsOverlay = heroVisual.querySelector(".parallax-overlay-stats");

    heroVisual.addEventListener("mousemove", (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Move layers in opposing directions/velocities
      gsap.to(cadBack, { x: x * 0.05, y: y * 0.05, duration: 0.8, ease: "power2.out" });
      gsap.to(imageFront, { x: -x * 0.02, y: -y * 0.02, duration: 0.8, ease: "power2.out" });
      gsap.to(statsOverlay, { x: x * 0.08, y: y * 0.08, duration: 0.8, ease: "power2.out" });
    });

    heroVisual.addEventListener("mouseleave", () => {
      // Return to original positions
      gsap.to([cadBack, imageFront, statsOverlay], { x: 0, y: 0, duration: 1, ease: "power2.out" });
    });
  }
}

/* ==========================================================================
   3. RENDER-TO-WIREFRAME WIPE SCROLL SCRUB
   ========================================================================== */
function initWipeScrubs() {
  document.querySelectorAll(".reveal-container").forEach((container) => {
    const renderFront = container.querySelector(".render-frontend");
    const sliderBar = container.querySelector(".scrub-slider-bar");
    
    if (!renderFront || !sliderBar) return;

    // Set initial state: photo fully visible (clip-path covers 100%)
    gsap.fromTo(renderFront,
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
            // Smooth left-to-right wipe by shifting the left edge of the polygon clip
            renderFront.style.clipPath = `polygon(${pct}% 0%, 100% 0%, 100% 100%, ${pct}% 100%)`;
            sliderBar.style.left = `${pct}%`;
          }
        }
      }
    );
  });
}

/* ==========================================================================
   4. VANILLA JS FALLBACK (If GSAP is not available)
   ========================================================================== */
function initVanillaFallback() {
  console.warn("GSAP/ScrollTrigger not loaded. Initializing vanilla scroll transitions.");

  // Simple scroll listener to handle drawing and slide-scrub
  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;

    // Scrub wipe containers manually
    document.querySelectorAll(".reveal-container").forEach((container) => {
      const rect = container.getBoundingClientRect();
      const elementHeight = rect.height;
      const elementTop = rect.top;

      // Check if element is in viewport
      if (elementTop < vh && elementTop + elementHeight > 0) {
        // Calculate progress ratio (0 to 1)
        const visibleRange = vh + elementHeight;
        const currentProgress = (vh - elementTop) / visibleRange;
        const clampedProgress = Math.max(0, Math.min(1, currentProgress));
        const pct = clampedProgress * 100;

        const renderFront = container.querySelector(".render-frontend");
        const sliderBar = container.querySelector(".scrub-slider-bar");
        if (renderFront && sliderBar) {
          renderFront.style.clipPath = `polygon(${pct}% 0%, 100% 0%, 100% 100%, ${pct}% 100%)`;
          sliderBar.style.left = `${pct}%`;
        }
      }
    });

    // Faint overlay fade in
    document.querySelectorAll(".cad-drawing-path").forEach((path) => {
      const rect = path.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        path.style.strokeDashoffset = "0";
        path.style.strokeOpacity = "0.7";
      }
    });
  });
}

/* ==========================================================================
   5. STRATEGIC CAPITAL TAX CALCULATOR
   ========================================================================== */
function initTaxCalculator() {
  const homeValueSlider = document.getElementById("homeValue");
  const homeValueVal = document.getElementById("homeValueVal");
  
  const reclassPercentageRadio = document.getElementsByName("reclassPct");
  
  const taxRateRadio = document.getElementsByName("taxRate");

  // Output fields
  const outPersonalProperty = document.getElementById("outPersonalProperty");
  const outDeduction = document.getElementById("outDeduction");
  const outTaxSavings = document.getElementById("outTaxSavings");

  if (!homeValueSlider) return;

  function calculateTaxSavings() {
    const homeValue = parseInt(homeValueSlider.value, 10);
    
    // Get reclassification rate
    let reclassRate = 0.30; // default 30%
    for (const r of reclassPercentageRadio) {
      if (r.checked) {
        reclassRate = parseFloat(r.value);
        break;
      }
    }

    // Get marginal tax rate
    let taxRate = 0.37; // default 37%
    for (const r of taxRateRadio) {
      if (r.checked) {
        taxRate = parseFloat(r.value);
        break;
      }
    }

    // Mathematical calculations
    const personalPropertyBasis = homeValue * reclassRate;
    const yearOneDeduction = personalPropertyBasis; // 100% bonus depreciation under Cost Segregation
    const yearOneSavings = yearOneDeduction * taxRate;

    // Render values
    homeValueVal.innerText = `$${(homeValue / 1000000).toFixed(1)}M`;
    outPersonalProperty.innerText = `$${personalPropertyBasis.toLocaleString()}`;
    outDeduction.innerText = `$${yearOneDeduction.toLocaleString()}`;
    outTaxSavings.innerText = `$${Math.round(yearOneSavings).toLocaleString()}`;
  }

  // Bind event listeners
  homeValueSlider.addEventListener("input", calculateTaxSavings);
  reclassPercentageRadio.forEach(r => r.addEventListener("change", calculateTaxSavings));
  taxRateRadio.forEach(r => r.addEventListener("change", calculateTaxSavings));

  // Run initial calculation
  calculateTaxSavings();
}

/* ==========================================================================
   6. STICKY LEAD QUALIFICATION SURVEY
   ========================================================================== */
function initLeadSurvey() {
  const modalOverlay = document.getElementById("surveyModal");
  const drawer = document.getElementById("surveyDrawer");
  const closeBtn = document.getElementById("closeSurveyBtn");
  const openButtons = document.querySelectorAll(".open-survey-btn");
  const leadForm = document.getElementById("leadForm");
  const surveySuccess = document.getElementById("surveySuccess");
  const leadIdVal = document.getElementById("leadIdVal");
  const successCloseBtn = document.getElementById("successCloseBtn");

  if (!modalOverlay || !drawer) return;

  // Open modal
  function openSurvey(e) {
    if (e) e.preventDefault();
    modalOverlay.classList.add("active");
    document.body.style.overflow = "hidden"; // Lock page scroll
    
    // Reset form state on open
    if (leadForm) leadForm.style.display = "block";
    if (surveySuccess) surveySuccess.style.display = "none";
  }

  // Close modal
  function closeSurvey() {
    modalOverlay.classList.remove("active");
    document.body.style.overflow = ""; // Unlock page scroll
  }

  // Event bindings to open
  openButtons.forEach(btn => btn.addEventListener("click", openSurvey));
  
  if (closeBtn) closeBtn.addEventListener("click", closeSurvey);
  if (successCloseBtn) successCloseBtn.addEventListener("click", closeSurvey);
  
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeSurvey();
  });

  // Handle Form Submission
  if (leadForm) {
    leadForm.addEventListener("submit", (e) => {
      e.preventDefault();

      // Gather input data
      const data = {
        projectScope: document.getElementById("projectScope").value,
        dimensions: document.getElementById("dimensions").value.trim(),
        budget: document.getElementById("budget").value,
        tradePartner: document.getElementById("tradePartner").checked ? "Trade Partner" : "Owner/Other",
        name: document.getElementById("leadName").value.trim(),
        email: document.getElementById("leadEmail").value.trim(),
        phone: document.getElementById("leadPhone").value.trim(),
        location: document.getElementById("leadLocation").value.trim()
      };

      console.log("Submitting qualified lead parameters:", data);
      localStorage.setItem("latestLeadSubmission", JSON.stringify(data));

      // Generate randomized 5-character alphanumeric Lead ID
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      let suffix = "";
      for (let i = 0; i < 5; i++) {
        suffix += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      const leadIdCode = `BDF-${suffix}`;

      // Update UI
      if (leadIdVal) leadIdVal.innerText = leadIdCode;
      
      // Hide form fields and display success panel
      leadForm.style.display = "none";
      if (surveySuccess) surveySuccess.style.display = "block";
      
      // Reset form fields
      leadForm.reset();
    });
  }
}
