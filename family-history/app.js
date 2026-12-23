(function () {
  var STORAGE_KEY = "familyHistoryTextSize";
  var TOTAL = 5;
  var current = 1;
  var savedScroll = 0;

  var html = document.documentElement;
  var steps = Array.prototype.slice.call(document.querySelectorAll(".step"));
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".step-tab"));
  var statusEl = document.getElementById("step-status");
  var backBtn = document.getElementById("btn-back");
  var nextBtn = document.getElementById("btn-next");
  var sizeNormal = document.getElementById("size-normal");
  var sizeLarge = document.getElementById("size-large");
  var dnaToggle = document.getElementById("dna-toggle");
  var dnaDetails = document.getElementById("dna-details");
  var printBtn = document.getElementById("print-guide");
  var startOverBtn = document.getElementById("start-over");
  var otherCards = document.getElementById("other-cards");
  var johnFurther = document.getElementById("john-further");
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");
  var lightboxStage = document.getElementById("lightbox-stage");

  function applyTextSize(large) {
    html.classList.toggle("text-large", large);
    sizeNormal.setAttribute("aria-pressed", large ? "false" : "true");
    sizeLarge.setAttribute("aria-pressed", large ? "true" : "false");
    try {
      localStorage.setItem(STORAGE_KEY, large ? "large" : "normal");
    } catch (err) {
      /* localStorage may be unavailable */
    }
  }

  function readTextSize() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "large";
    } catch (err) {
      return false;
    }
  }

  function showStep(n, scroll) {
    current = Math.min(TOTAL, Math.max(1, n));
    steps.forEach(function (step) {
      var active = Number(step.getAttribute("data-step")) === current;
      step.classList.toggle("is-active", active);
      step.hidden = !active;
    });
    tabs.forEach(function (tab) {
      var active = Number(tab.getAttribute("data-step")) === current;
      tab.classList.toggle("is-active", active);
      if (active) {
        tab.setAttribute("aria-current", "step");
      } else {
        tab.removeAttribute("aria-current");
      }
    });
    statusEl.textContent = "Step " + current + " of " + TOTAL;
    backBtn.disabled = current === 1;
    nextBtn.disabled = current === TOTAL;
    nextBtn.textContent = current === TOTAL ? "Done" : "Next";
    if (scroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function openLightbox(src, caption, alt) {
    savedScroll = window.scrollY || window.pageYOffset || 0;
    lightboxImg.src = src;
    lightboxImg.alt = alt || caption || "Draft card";
    lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) {
      return;
    }
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
    window.scrollTo(0, savedScroll);
  }

  function lightboxOpen() {
    return !lightbox.hidden;
  }

  applyTextSize(readTextSize());
  showStep(1, false);

  sizeNormal.addEventListener("click", function () {
    applyTextSize(false);
  });
  sizeLarge.addEventListener("click", function () {
    applyTextSize(true);
  });

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      showStep(Number(tab.getAttribute("data-step")), true);
    });
  });

  backBtn.addEventListener("click", function () {
    showStep(current - 1, true);
  });
  nextBtn.addEventListener("click", function () {
    if (current < TOTAL) {
      showStep(current + 1, true);
    }
  });

  dnaToggle.addEventListener("click", function () {
    var open = dnaDetails.hidden;
    dnaDetails.hidden = !open;
    dnaToggle.setAttribute("aria-expanded", open ? "true" : "false");
    dnaToggle.textContent = open ? "Hide DNA Details" : "Show DNA Details";
  });

  printBtn.addEventListener("click", function () {
    window.print();
  });

  startOverBtn.addEventListener("click", function () {
    dnaDetails.hidden = true;
    dnaToggle.setAttribute("aria-expanded", "false");
    dnaToggle.textContent = "Show DNA Details";
    if (otherCards) {
      otherCards.open = false;
    }
    if (johnFurther) {
      johnFurther.open = false;
    }
    showStep(1, true);
  });

  document.querySelectorAll(".scan-open").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = btn.querySelector("img");
      openLightbox(
        btn.getAttribute("data-full"),
        btn.getAttribute("data-caption"),
        img ? img.getAttribute("alt") : ""
      );
    });
  });

  lightboxClose.addEventListener("click", function (event) {
    event.stopPropagation();
    closeLightbox();
  });

  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox || event.target === lightboxStage) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (lightboxOpen()) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      }
      return;
    }
    if (event.key === "ArrowRight") {
      if (current < TOTAL) {
        showStep(current + 1, true);
      }
    } else if (event.key === "ArrowLeft") {
      if (current > 1) {
        showStep(current - 1, true);
      }
    }
  });

  window.addEventListener("beforeprint", function () {
    steps.forEach(function (step) {
      step.hidden = false;
    });
    dnaDetails.hidden = false;
    if (otherCards) {
      otherCards.open = true;
    }
    if (johnFurther) {
      johnFurther.open = true;
    }
  });

  window.addEventListener("afterprint", function () {
    showStep(current, false);
  });
})();
