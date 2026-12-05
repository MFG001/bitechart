/* Theme toggle: saved choice wins; otherwise follow the system. */
(function () {
  "use strict";

  var KEY = "bitechart-theme";
  var root = document.documentElement;

  function systemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function readStored() {
    try {
      var value = localStorage.getItem(KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function apply(theme) {
    var dark = theme === "dark";
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#07141e" : "#e5f4ef");
    var buttons = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", dark ? "true" : "false");
    }
  }

  apply(readStored() || systemTheme());

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-theme-toggle]");
    if (!button) return;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(KEY, next);
    } catch (error) {}
    apply(next);
  });

  var viewMap = {
    features: "features",
    forecast: "features",
    "fish-guide": "features",
    "on-the-water": "features",
    "bite-reports": "home",
    coverage: "coverage",
    waters: "coverage",
    membership: "membership",
    advertise: "advertise"
  };

  function viewFromHash() {
    var hash = (location.hash || "").replace(/^#/, "");
    return Object.prototype.hasOwnProperty.call(viewMap, hash) ? viewMap[hash] : "home";
  }

  function showView() {
    if (!document.querySelector("[data-view]")) return;
    var view = viewFromHash();
    root.setAttribute("data-view", view);
    var links = document.querySelectorAll(".nav a[data-nav], .brand[data-nav]");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("data-nav") === view) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
    var hash = (location.hash || "").replace(/^#/, "");
    var target = hash ? document.getElementById(hash) : null;
    if ((hash === "forecast" || hash === "fish-guide" || hash === "on-the-water" || hash === "bite-reports") && target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", showView);
  showView();

  document.addEventListener("click", function (event) {
    var step = event.target.closest(".taps li");
    if (!step) return;
    var list = step.parentNode;
    if (!list || !list.classList.contains("taps")) return;
    var steps = list.querySelectorAll("li");
    for (var i = 0; i < steps.length; i++) steps[i].classList.remove("is-on");
    step.classList.add("is-on");
  });

  var media = window.matchMedia("(prefers-color-scheme: dark)");
  function onSystemChange() {
    if (!readStored()) apply(systemTheme());
  }
  if (typeof media.addEventListener === "function") {
    media.addEventListener("change", onSystemChange);
  } else if (typeof media.addListener === "function") {
    media.addListener(onSystemChange);
  }
})();

/*
 * Advertiser inquiries.
 * Greg: paste a Formspree endpoint or webhook URL here so a submission can
 * trigger the automatic reply with the current rate card and media kit.
 * Example: "https://formspree.io/f/xxxxxxxx"
 * Leave it empty (or leave the example placeholder) to use the mailto fallback.
 */
var BITECHART_ADVERTISE_ENDPOINT = "";

/* Greg: inbox used only when BITECHART_ADVERTISE_ENDPOINT is not set. */
var BITECHART_ADVERTISE_EMAIL = "advertise@bitechart.app";

(function () {
  "use strict";

  var form = document.getElementById("advertise-form");
  if (!form) return;

  var thanks = document.getElementById("advertise-thanks");
  var error = document.getElementById("advertise-error");
  var reset = document.getElementById("advertise-reset");

  function endpointReady(url) {
    var value = String(url || "").trim();
    if (!/^https:\/\//i.test(value)) return false;
    return !/xxxxxxxx|YOUR_|PASTE_HERE|example\.com/i.test(value);
  }

  function payload() {
    var data = new FormData(form);
    return {
      business_name: data.get("business_name"),
      contact_name: data.get("contact_name"),
      email: data.get("email"),
      business_type: data.get("business_type"),
      target_region: data.get("target_region"),
      message: data.get("message") || "",
      _subject: "BiteChart advertiser inquiry",
      _replyto: data.get("email")
    };
  }

  function mailtoUrl(body) {
    var lines = [
      "Business: " + body.business_name,
      "Contact: " + body.contact_name,
      "Email: " + body.email,
      "Type: " + body.business_type,
      "Region or ZIPs: " + body.target_region,
      "",
      body.message
    ];
    return "mailto:" + encodeURIComponent(BITECHART_ADVERTISE_EMAIL) +
      "?subject=" + encodeURIComponent(body._subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));
  }

  function showThanks() {
    error.hidden = true;
    form.hidden = true;
    thanks.hidden = false;
  }

  function showError(message) {
    error.textContent = message;
    error.hidden = false;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var body = payload();
    var submit = form.querySelector("[type=submit]");
    submit.disabled = true;
    error.hidden = true;

    if (!endpointReady(BITECHART_ADVERTISE_ENDPOINT)) {
      window.location.href = mailtoUrl(body);
      showThanks();
      submit.disabled = false;
      return;
    }

    fetch(BITECHART_ADVERTISE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(body)
    }).then(function (response) {
      if (!response.ok) throw new Error("Request failed");
      showThanks();
    }).catch(function () {
      showError("That didn’t send. Your email app can still deliver it.");
      window.location.href = mailtoUrl(body);
    }).then(function () {
      submit.disabled = false;
    });
  });

  if (reset) {
    reset.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      thanks.hidden = true;
      error.hidden = true;
      var first = form.querySelector("input");
      if (first) first.focus();
    });
  }
})();
