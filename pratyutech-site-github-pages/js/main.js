/* PratyuTech — essential JS (theme, mobile menu, portfolio filter, contact form) */
(function () {
  var root = document.documentElement;

  // Theme toggle (saved in localStorage as "pt-theme"; default = light)
  function setTheme(t) {
    root.classList.toggle("dark", t === "dark");
    root.style.colorScheme = t;
  }
  var toggle = document.getElementById("theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.classList.contains("dark") ? "light" : "dark";
      setTheme(next);
      try { localStorage.setItem("pt-theme", next); } catch (e) {}
    });
  }

  // Mobile menu
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobile-menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menu.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Portfolio filter
  var filters = document.querySelectorAll(".filter");
  var items = document.querySelectorAll("[data-cat]");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filters.forEach(function (b) { b.classList.toggle("active", b === btn); });
      items.forEach(function (el) {
        el.classList.toggle("hidden", f !== "All" && el.getAttribute("data-cat") !== f);
      });
    });
  });

  // Contact form -> Google Sheets (Apps Script Web App)
  var GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbyMCf2lb_d9cFIHg-4371Txsh-xBk6vxEx0zy8yWQQ26IRlOkyatY4U7YHwNfLpYnQzhg/exec";

  var REVENUE_LABELS = {
    "pre-seed": "Pre-revenue / Seed",
    "<1m": "Less than $1M",
    "1m-10m": "$1M \u2013 $10M",
    "10m-50m": "$10M \u2013 $50M",
    "50m+": "$50M+"
  };

  var form = document.getElementById("contact-form");
  if (form) {
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var errEl = document.getElementById("form-error");
    var submitBtn = form.querySelector('button[type="submit"]');
    var originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";

    function showError(msg) {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.classList.toggle("hidden", !msg);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      showError("");

      var ok = true;
      form.querySelectorAll(".field").forEach(function (f) {
        var input = f.querySelector("input,textarea,select");
        if (!input) return;
        var v = input.value.trim();
        var bad = (input.required && !v) ||
          (input.type === "email" && v && !emailRe.test(v)) ||
          (input.type === "url" && v && !/^https?:\/\/\S+$/i.test(v));
        f.classList.toggle("invalid", bad);
        if (bad) ok = false;
      });
      if (!ok) {
        var firstBad = form.querySelector(".invalid input,.invalid textarea");
        if (firstBad) firstBad.focus();
        return;
      }

      var raw = Object.fromEntries(new FormData(form).entries());
      var params = new URLSearchParams();
      params.append("fullName", (raw.fullName || "").trim());
      params.append("email", (raw.email || "").trim());
      params.append("company", (raw.company || "").trim());
      params.append("role", (raw.role || "").trim());
      params.append("revenue", REVENUE_LABELS[raw.revenue] || raw.revenue || "");
      params.append("linkedin", (raw.linkedin || "").trim());
      params.append("message", (raw.message || "").trim());

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      // mode: "no-cors" avoids Google Apps Script redirect CORS blocks (works on file:// and https://)
      fetch(GOOGLE_SHEET_URL, {
        method: "POST",
        mode: "no-cors",
        body: params
      })
        .then(function () {
          form.reset();
          form.classList.add("hidden");
          var thanks = document.getElementById("thanks");
          if (thanks) thanks.classList.remove("hidden");
        })
        .catch(function (err) {
          console.error("Contact form submission error:", err);
          showError("Network error: could not reach the form server. Check your internet connection and try again.");
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHtml;
          }
        });
    });

    form.addEventListener("input", function (e) {
      var f = e.target.closest(".field");
      if (f) f.classList.remove("invalid");
      showError("");
    });
  }
})();
