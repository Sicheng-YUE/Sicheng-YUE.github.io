/* YUE Sicheng — homepage interactions.
   Vanilla JS, no dependencies, no network requests.
   Needs i18n.js (loaded first, also deferred). */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var I18N = window.I18N || { en: {}, zh: {} };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lang = root.lang === "zh-CN" ? "zh" : "en";

  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

  /* ---------- i18n ---------- */
  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]);
    if (s == null) s = I18N.en[key];
    if (s == null) return key;
    if (vars && typeof s === "string") {
      s = s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ""; });
    }
    return s;
  }

  // English lives in the HTML; remember it the first time we overwrite it.
  function applyLang(next) {
    lang = next === "zh" ? "zh" : "en";
    var zh = I18N.zh || {};

    doc.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (el.__en == null) el.__en = el.innerHTML;
      var key = el.getAttribute("data-i18n");
      el.innerHTML = lang === "zh" && zh[key] != null ? zh[key] : el.__en;
    });

    doc.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      if (!el.__enAttr) el.__enAttr = {};
      el.getAttribute("data-i18n-attr").split("|").forEach(function (pair) {
        var i = pair.indexOf(":");
        var attr = pair.slice(0, i), key = pair.slice(i + 1);
        if (!(attr in el.__enAttr)) el.__enAttr[attr] = el.getAttribute(attr);
        el.setAttribute(attr, lang === "zh" && zh[key] != null ? zh[key] : el.__enAttr[attr]);
      });
    });

    root.lang = lang === "zh" ? "zh-CN" : "en";
    doc.title = t("doc.title");
    doc.querySelectorAll(".lang-switch [data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    var yearEl = doc.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    syncThemeButton();
    syncFieldButton();
    if (heatmap) heatmap.render(true);
  }

  doc.querySelectorAll(".lang-switch [data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = b.getAttribute("data-lang");
      if (next === lang) return;
      store("ys-lang", next);
      applyLang(next);
    });
  });

  /* ---------- Theme (day / night) ---------- */
  var themeBtn = doc.getElementById("theme-toggle");
  var themeMeta = doc.querySelector('meta[name="theme-color"]');
  function currentTheme() { return root.getAttribute("data-theme") === "night" ? "night" : "day"; }
  function syncThemeButton() {
    var night = currentTheme() === "night";
    if (themeBtn) {
      var label = t(night ? "theme.toDay" : "theme.toNight");
      themeBtn.setAttribute("aria-pressed", String(night));
      themeBtn.setAttribute("aria-label", label);
      themeBtn.title = label;
    }
    if (themeMeta) themeMeta.setAttribute("content", night ? "#071613" : "#0a3b2f");
  }
  var animTimer = null;
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "night" ? "day" : "night";
      if (!reduceMotion) {
        root.classList.add("theme-anim");
        clearTimeout(animTimer);
        animTimer = setTimeout(function () { root.classList.remove("theme-anim"); }, 450);
      }
      root.setAttribute("data-theme", next);
      store("ys-theme", next);
      syncThemeButton();
    });
  }

  /* ---------- Background effect (neural network / cells), drawn by bg-field.js ---------- */
  var fieldBtn = doc.getElementById("field-toggle");
  function currentField() { return root.getAttribute("data-field") === "cells" ? "cells" : "neural"; }
  function syncFieldButton() {
    if (!fieldBtn) return;
    var label = t(currentField() === "cells" ? "field.toNeural" : "field.toCells");
    fieldBtn.setAttribute("aria-label", label);
    fieldBtn.title = label;
  }
  if (fieldBtn) {
    fieldBtn.addEventListener("click", function () {
      var next = currentField() === "cells" ? "neural" : "cells";
      root.setAttribute("data-field", next);
      store("ys-field", next);
      syncFieldButton();
    });
  }

  /* ---------- Toast ---------- */
  var toastEl = doc.getElementById("toast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  /* ---------- Placeholder links: explain instead of jumping to top ---------- */
  doc.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-placeholder]");
    if (!a) return;
    if (a.getAttribute("href") && a.getAttribute("href") !== "#") return; // already a real link
    e.preventDefault();
    var raw = a.getAttribute("data-placeholder");
    var name = lang === "zh" && I18N.zh && I18N.zh["ph." + raw] ? I18N.zh["ph." + raw] : raw;
    toast(t("toast.placeholder", { name: name }));
  });

  /* ---------- Copy email ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      doc.body.appendChild(ta);
      ta.select();
      try { doc.execCommand("copy") ? resolve() : reject(); } catch (err) { reject(err); }
      doc.body.removeChild(ta);
    });
  }
  doc.querySelectorAll(".copy-btn[data-copy]").forEach(function (btn) {
    var use = btn.querySelector("use");
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      copyText(value).then(function () {
        toast(t("toast.copied", { value: value }));
        if (use) {
          use.setAttribute("href", "#i-check");
          setTimeout(function () { use.setAttribute("href", "#i-copy"); }, 1600);
        }
      }, function () {
        toast(t("toast.copyFail"));
      });
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    reveals.forEach(function (el) { io.observe(el); });
    // Safety net: if the observer never fires (odd print/embedded contexts), show everything.
    setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add("in"); });
    }, 1200);
  }

  /* ---------- Active nav link ---------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll(".nav-links a[href^='#']"));
  var sections = navLinks
    .map(function (a) { return doc.querySelector(a.getAttribute("href")); })
    .filter(Boolean);
  function updateActive() {
    var probe = window.innerHeight * 0.3;
    var current = null;
    sections.forEach(function (sec) {
      if (sec.getBoundingClientRect().top <= probe) current = sec.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { updateActive(); ticking = false; });
  }, { passive: true });
  updateActive();

  /* ---------- Contribution heatmap (real counts, hard-coded) ---------- */
  var heatmap = (function () {
    var heat = doc.getElementById("heatmap");
    if (!heat) return null;
    var grid = heat.querySelector(".heat-grid");
    var months = heat.querySelector(".heat-months");
    var dayCol = heat.querySelector(".heat-days");
    var wrap = heat.parentElement;
    var totalEl = doc.getElementById("heat-total");
    var lastWeeks = 0;

    // Real GitHub contribution counts, exported once from GitHub (not by this page).
    // Window: 2025-12-07 .. 2026-12-08. Days not listed here had zero contributions.
    // To refresh, re-run the query in the project README and update this object.
    var DATA = {
      "2026-01-04": 1,
      "2026-12-07": 4,
      "2026-12-08": 2
    };
    function countFor(d) {
      return DATA[ymd(d)] || 0;
    }
    function levelFor(n) {
      if (n <= 0) return 0;
      if (n <= 2) return 1;
      if (n <= 4) return 2;
      if (n <= 7) return 3;
      return 4;
    }
    function cssPx(name, fallback) {
      var v = parseFloat(getComputedStyle(heat).getPropertyValue(name));
      return isNaN(v) ? fallback : v;
    }
    function ymd(d) {
      var m = d.getMonth() + 1, day = d.getDate();
      return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
    }
    function setStat(id, value, unit) {
      var el = doc.getElementById(id);
      if (!el) return;
      el.textContent = String(value);
      if (unit) {
        var s = doc.createElement("small");
        s.textContent = unit;
        el.appendChild(s);
      }
    }

    function render(force) {
      var cell = cssPx("--cell", 11);
      var gap = cssPx("--gap", 3);
      var avail = wrap.clientWidth - 28; // minus day-label column
      var weeks = Math.max(12, Math.min(53, Math.floor((avail + gap) / (cell + gap))));
      if (weeks === lastWeeks && !force) return;
      lastWeeks = weeks;

      var MONTHS = t("heat.months");
      var labels = t("heat.dayLabels");
      Array.prototype.forEach.call(dayCol.children, function (s, i) { s.textContent = labels[i] || ""; });

      var today = new Date();
      today.setHours(0, 0, 0, 0);
      var start = new Date(today);
      start.setDate(today.getDate() - today.getDay() - (weeks - 1) * 7); // Sunday, `weeks` columns ago

      var frag = doc.createDocumentFragment();
      var monthFrag = doc.createDocumentFragment();
      var total = 0, active = 0, streak = 0, bestStreak = 0;
      var byWeekday = [0, 0, 0, 0, 0, 0, 0];
      var lastMonth = -1, lastLabelWeek = -10;
      var d = new Date(start);
      for (var w = 0; w < weeks; w++) {
        for (var r = 0; r < 7; r++) {
          var c = doc.createElement("span");
          c.className = "heat-cell";
          if (d > today) {
            c.classList.add("empty");
          } else {
            var n = countFor(d);
            c.setAttribute("data-l", String(levelFor(n)));
            total += n;
            byWeekday[r] += n;
            if (n > 0) { active++; streak++; if (streak > bestStreak) bestStreak = streak; } else { streak = 0; }
            c.title = t("heat.cell", { n: n, date: ymd(d) });
          }
          if (r === 0 && d.getMonth() !== lastMonth) {
            if (w - lastLabelWeek >= 3 && w <= weeks - 2) {
              var m = doc.createElement("span");
              m.textContent = MONTHS[d.getMonth()];
              m.style.left = w * (cell + gap) + "px";
              monthFrag.appendChild(m);
              lastLabelWeek = w;
            }
            lastMonth = d.getMonth();
          }
          frag.appendChild(c);
          d.setDate(d.getDate() + 1);
        }
      }
      grid.replaceChildren(frag);
      months.replaceChildren(monthFrag);
      months.style.width = weeks * (cell + gap) - gap + "px";
      if (totalEl) {
        totalEl.textContent = t("heat.total", { n: total.toLocaleString(lang === "zh" ? "zh-CN" : "en-US"), w: weeks });
      }
      var busiest = byWeekday.indexOf(Math.max.apply(null, byWeekday));
      setStat("heat-active", active, t(active === 1 ? "heat.daysOne" : "heat.days"));
      setStat("heat-streak", bestStreak, t(bestStreak === 1 ? "heat.daysOne" : "heat.days"));
      setStat("heat-busiest", t("heat.weekdays")[busiest], "");
    }

    if ("ResizeObserver" in window) {
      var rafId = 0;
      new ResizeObserver(function () {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(function () { render(false); });
      }).observe(wrap);
    } else {
      window.addEventListener("resize", function () { render(false); });
    }
    return { render: render };
  })();

  /* ---------- Visit counter (static number, refreshed daily) ---------- */
  (function () {
    var box = doc.getElementById("visits");
    var out = doc.getElementById("visit-count");
    if (!box || !out || !window.fetch) return;
    fetch("visits.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.total !== "number") return;
        out.textContent = d.total.toLocaleString(lang === "zh" ? "zh-CN" : "en-US");
        box.hidden = false;
      })
      .catch(function () { /* offline or missing file: keep the pill hidden */ });
  })();

  /* ---------- Initial paint ---------- */
  applyLang(lang);           // also renders the heatmap and syncs the theme button
  root.classList.remove("i18n-pending");
  window.__siteReady = true;
})();
