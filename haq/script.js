(function () {
  function smoothScrollTo(target) {
    var el = document.querySelector(target);
    if (!el) return;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - 72,
      behavior: "smooth",
    });
  }

  document.querySelectorAll("[data-scroll-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-scroll-target");
      if (target) smoothScrollTo(target);
    });
  });

  var chipsByQuestion = {};
  document.querySelectorAll(".chip[data-question]").forEach(function (chip) {
    var q = chip.getAttribute("data-question");
    if (!chipsByQuestion[q]) chipsByQuestion[q] = [];
    chipsByQuestion[q].push(chip);
    chip.addEventListener("click", function () {
      chipsByQuestion[q].forEach(function (c) {
        c.classList.remove("is-selected");
      });
      chip.classList.add("is-selected");
    });
  });

  var generateButton = document.getElementById("generate-summary");
  var summaryText = document.getElementById("summary-text");
  var summaryTips = document.getElementById("summary-tips");
  var patchedMetric = document.querySelector('[data-metric="patched"]');
  var accountsMetric = document.querySelector('[data-metric="accounts"]');
  var exposedMetric = document.querySelector('[data-metric="exposed"]');
  var urlInput = document.getElementById("url-input");
  var urlScanButton = document.getElementById("run-url-scan");
  var urlRiskLabel = document.getElementById("url-risk-label");
  var urlRiskText = document.getElementById("url-risk-text");
  var urlRiskIssues = document.getElementById("url-risk-issues");

  function getAnswer(questionKey) {
    var list = chipsByQuestion[questionKey] || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].classList.contains("is-selected")) {
        return list[i].getAttribute("data-value");
      }
    }
    return null;
  }

  function updateMetrics(q1, q2, q3) {
    if (patchedMetric) {
      patchedMetric.textContent = q1 === "yes" ? "Patched" : q1 === "no" ? "Needs work" : "--";
    }
    if (accountsMetric) {
      accountsMetric.textContent = q2 === "yes" ? "Protected" : q2 === "no" ? "At risk" : "--";
    }
    if (exposedMetric) {
      exposedMetric.textContent = q3 === "yes" ? "Quiet" : q3 === "no" ? "Noisy" : "--";
    }
  }

  function buildSummary() {
    var q1 = getAnswer("q1");
    var q2 = getAnswer("q2");
    var q3 = getAnswer("q3");

    updateMetrics(q1, q2, q3);

    var answeredCount = [q1, q2, q3].filter(Boolean).length;
    if (!answeredCount) {
      summaryText.textContent = "Answer at least one question to see tailored suggestions.";
      summaryTips.innerHTML = "";
      return;
    }

    if (answeredCount < 3) {
      summaryText.textContent = "Partial snapshot. Complete all three questions for a clearer picture.";
    } else {
      summaryText.textContent = "Local-only summary based on your answers:";
    }

    var tips = [];

    if (q1 === "no") {
      tips.push({
        type: "warning",
        text: "Turn on automatic security updates on your phone and laptop. It closes most known holes without extra effort.",
      });
    } else if (q1 === "yes") {
      tips.push({
        type: "ok",
        text: "Your devices are set to update themselves. That removes a large class of basic attacks.",
      });
    }

    if (q2 === "no") {
      tips.push({
        type: "warning",
        text: "Adopt a password manager and change passwords for email, banking, and main socials first.",
      });
    } else if (q2 === "yes") {
      tips.push({
        type: "ok",
        text: "Password manager in place. Next step: ensure two-factor is enabled on critical accounts.",
      });
    }

    if (q3 === "no") {
      tips.push({
        type: "warning",
        text: "Mute non-essential notifications for a week and notice which ones you truly miss.",
      });
    } else if (q3 === "yes") {
      tips.push({
        type: "ok",
        text: "Notifications are filtered. Protect focus further with short, scheduled online windows.",
      });
    }

    summaryTips.innerHTML = "";
    tips.forEach(function (tip) {
      var li = document.createElement("li");
      if (tip.type === "warning") li.classList.add("is-warning");
      li.textContent = tip.text;
      summaryTips.appendChild(li);
    });
  }

  if (generateButton) {
    generateButton.addEventListener("click", function () {
      buildSummary();
    });
  }

  var introOverlay = document.getElementById("intro-overlay");

  function hideIntro() {
    if (!introOverlay) return;
    if (introOverlay.classList.contains("is-hidden")) return;
    introOverlay.classList.add("is-hidden");
    introOverlay.setAttribute("aria-hidden", "true");
  }

  if (introOverlay) {
    window.setTimeout(hideIntro, 1200);
    introOverlay.addEventListener("click", hideIntro);
    window.addEventListener("keydown", function (event) {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        hideIntro();
      }
    });
  }

  if (document.body) {
    window.addEventListener("load", function () {
      document.body.classList.add("is-ready");
    });
  }

  var navLinks = document.querySelectorAll("[data-nav-link]");
  if (navLinks.length && document.body) {
    navLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        var href = link.getAttribute("href");
        if (!href) return;
        event.preventDefault();
        document.body.classList.add("is-nav-transition");
        window.setTimeout(function () {
          window.location.href = href;
        }, 220);
      });
    });
  }

  function normalizeUrl(raw) {
    if (!raw) return null;
    var trimmed = raw.trim();
    if (!trimmed) return null;
    if (!/^https?:\/\//i.test(trimmed)) {
      trimmed = "https://" + trimmed;
    }
    try {
      return new URL(trimmed);
    } catch (e) {
      return null;
    }
  }

  function isIpAddress(host) {
    if (!host) return false;
    return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host);
  }

  function analyzeUrl(raw) {
    var result = {
      level: "unknown",
      label: "Scan incomplete",
      text: "",
      issues: [],
    };

    var url = normalizeUrl(raw);
    if (!url) {
      result.level = "error";
      result.label = "URL could not be parsed";
      result.text = "Check the address format and try again (for example: https://example.com/login).";
      return result;
    }

    var href = url.href;
    var protocol = url.protocol.toLowerCase();
    var host = url.hostname.toLowerCase();
    var port = url.port;
    var path = url.pathname.toLowerCase() + url.search.toLowerCase();

    var flags = [];

    if (protocol !== "https:") {
      flags.push({
        type: "warning",
        text: "Connection is not using HTTPS. Sensitive data should not be entered on HTTP or unknown protocols.",
      });
    }

    if (isIpAddress(host)) {
      flags.push({
        type: "warning",
        text: "Host is a raw IP address instead of a domain name, which is common in quickly deployed phishing links.",
      });
    }

    if (href.indexOf("@") !== -1) {
      flags.push({
        type: "warning",
        text: "The URL contains '@'. Browsers may ignore everything before '@', which attackers can use to hide the real destination.",
      });
    }

    if (host.indexOf("xn--") !== -1) {
      flags.push({
        type: "warning",
        text: "The domain uses punycode (xn--). This can be used to visually imitate other brands.",
      });
    }

    if (href.length > 160) {
      flags.push({
        type: "warning",
        text: "URL is unusually long. Overly long links often pack tracking or obfuscation.",
      });
    }

    if (port && port !== "80" && port !== "443") {
      flags.push({
        type: "warning",
        text: "Non-standard port in use. Be careful unless you explicitly trust this service.",
      });
    }

    var subdomainCount = host.split(".").length - 1;
    if (subdomainCount >= 3) {
      flags.push({
        type: "warning",
        text: "Domain has many subdomains, which is sometimes used to mimic trusted sites (e.g. brand.example.com.attacker.com).",
      });
    }

    var keywordHits = [];
    ["login", "signin", "verify", "update", "secure", "account", "pay", "wallet"].forEach(function (word) {
      if (path.indexOf(word) !== -1) keywordHits.push(word);
    });
    if (keywordHits.length) {
      flags.push({
        type: "warning",
        text: "The path contains sensitive-action words (" + keywordHits.join(", ") + "). Ensure the domain is one you explicitly trust.",
      });
    }

    var trustedLike = ["google.com", "github.com", "microsoft.com", "apple.com", "paypal.com", "amazon.com"];
    var looksTrusted = trustedLike.some(function (base) {
      return host === base || host.endsWith("." + base);
    });

    var warningCount = flags.length;
    if (!warningCount) {
      result.level = "low";
      result.label = looksTrusted ? "No obvious red flags (still verify)" : "No obvious red flags";
      result.text = "Heuristic checks did not find common phishing patterns. Still confirm the site via bookmarks or known URLs.";
    } else if (warningCount <= 2) {
      result.level = "medium";
      result.label = "Some potential risk factors";
      result.text = "At least one pattern often seen in unsafe links was detected. Treat the link with caution.";
    } else {
      result.level = "high";
      result.label = "Multiple phishing-like signals detected";
      result.text = "Several patterns associated with phishing are present. Avoid entering credentials unless you independently verify the URL.";
    }

    result.issues = flags;
    return result;
  }

  function renderUrlAnalysis(raw) {
    if (!urlRiskLabel || !urlRiskText || !urlRiskIssues) return;

    var analysis = analyzeUrl(raw);

    urlRiskLabel.textContent = analysis.label;
    urlRiskText.textContent = analysis.text;

    urlRiskIssues.innerHTML = "";
    (analysis.issues || []).forEach(function (issue) {
      var li = document.createElement("li");
      if (issue.type === "warning") li.classList.add("is-warning");
      li.textContent = issue.text;
      urlRiskIssues.appendChild(li);
    });
  }

  if (urlScanButton && urlInput) {
    urlScanButton.addEventListener("click", function () {
      renderUrlAnalysis(urlInput.value || "");
    });

    urlInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        renderUrlAnalysis(urlInput.value || "");
      }
    });
  }
})();
