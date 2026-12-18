/* Pandith Shreenivas Guruji — page behaviour (v3)
   - language switch (EN / Telugu / Kannada), remembered on the device
   - contact links filled from SITE_CONFIG (i18n.js)
   - problem cards + services selector built from PROBLEMS / SERVICES
   - hero word rotator, scroll reveals, step line, gallery slider
   - WhatsApp contact form */
(function () {
  "use strict";
  // security: never let another site show this page inside a frame (clickjacking)
  if (window.top !== window.self) {
    try { window.top.location = window.self.location.href; } catch (e) { document.body.innerHTML = ""; }
    return;
  }
  // built pages (/, /te/, /kn/) carry data-static="1": their language is fixed by the URL
  var STATIC = document.documentElement.dataset.static === "1";
  var BASE = STATIC ? "/" : "";              // asset paths work from /te/ and /kn/ too
  var CFG = window.SITE_CONFIG, DICT = window.I18N;
  var LANGS = ["en", "te", "kn"];
  var waBase = "https://wa.me/" + CFG.whatsapp;
  var lang = "en", svc = 0;

  function t(k) { var d = DICT[lang] || DICT.en; return d[k] != null ? d[k] : (DICT.en[k] != null ? DICT.en[k] : ""); }
  function plain(html) { var d = document.createElement("div"); d.innerHTML = html; return d.textContent; }
  function waLink(topicKey) {
    return waBase + "?text=" + encodeURIComponent(t("wa_hello") + "\n" + t("wa_topic") + ": " + plain(t(topicKey)));
  }

  /* ---------- contact links ---------- */
  document.querySelectorAll("[data-cfg-href]").forEach(function (a) {
    var k = a.dataset.cfgHref;
    a.href = k === "tel" ? "tel:+" + CFG.phone : k === "maps" ? CFG.mapsUrl : k === "mail" ? "mailto:" + CFG.email : waBase;
  });
  function fillConfig() {
    document.querySelectorAll("[data-cfg]").forEach(function (el) {
      var v = CFG[el.dataset.cfg];
      el.textContent = typeof v === "object" ? (v[lang] || v.en) : v;
    });
  }

  /* ---------- problem cards ---------- */
  var grid = document.getElementById("pgrid");
  grid.innerHTML = "";                       // built pages already hold the cards: rebuild cleanly
  window.PROBLEMS.forEach(function (p, i) {
    var a = document.createElement("a");
    a.className = "pc reveal";
    a.target = "_blank"; a.rel = "noopener";
    a.style.setProperty("--c1", p.c1); a.style.setProperty("--c2", p.c2);
    a.innerHTML =
      '<img class="pc__img" src="' + BASE + 'assets/img/problems/' + p.id + '.jpg" alt="" loading="lazy">' +
      '<svg class="pc__icon" viewBox="0 0 48 48" aria-hidden="true"><path d="' + p.icon + '"/></svg>' +
      '<div class="pc__body"><span class="pc__n">' + (i < 9 ? "0" : "") + (i + 1) + '</span>' +
      '<h3 data-i18n="' + p.id + '_t"></h3><p data-i18n="' + p.id + '_d"></p>' +
      '<span class="pc__go"><span data-i18n="ask_guruji"></span><span class="ico ico--arrow"></span></span></div>';
    var img = a.querySelector("img");
    img.addEventListener("error", function () { a.classList.add("noimg"); });   // no photo yet
    a.dataset.topic = p.id + "_t";
    grid.appendChild(a);
  });

  /* ---------- services selector ---------- */
  var list = document.getElementById("tpList"), panel = document.querySelector(".tp__panel");
  list.innerHTML = "";
  window.SERVICES.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab");
    b.innerHTML = "<i>0" + (i + 1) + '</i><span data-i18n="' + s.id + 't"></span>';
    b.addEventListener("click", function () { showService(i, true); });
    list.appendChild(b);
  });
  function showService(i, animate) {
    svc = i;
    var s = window.SERVICES[i];
    list.querySelectorAll("button").forEach(function (b, j) {
      b.classList.toggle("is-on", j === i); b.setAttribute("aria-selected", j === i);
    });
    document.getElementById("tpN").textContent = "0" + (i + 1);
    document.getElementById("tpT").innerHTML = t(s.id + "t");
    document.getElementById("tpD").innerHTML = t(s.id + "d");
    document.getElementById("tpImg").src = BASE + "assets/img/" + s.img + ".jpg";
    document.getElementById("tpA").href = waLink(s.id + "t");
    if (animate) { panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap"); }
  }

  /* ---------- form topic dropdown (problems + services) ---------- */
  var sel = document.getElementById("fTopic");
  function topicKeys() {
    return window.PROBLEMS.map(function (p) { return p.id + "_t"; })
      .concat(window.SERVICES.map(function (s) { return s.id + "t"; }));
  }
  function fillSelect() {
    var keep = sel.value;
    sel.innerHTML = "";
    topicKeys().forEach(function (k) {
      var o = document.createElement("option");
      o.value = k; o.textContent = plain(t(k));
      sel.appendChild(o);
    });
    if (keep) sel.value = keep;
  }

  /* ---------- hero word rotator ---------- */
  var rot = document.getElementById("rot"), rotI = 0, rotTimer;
  function startRot() {
    clearInterval(rotTimer);
    var words = t("rot"); rotI = 0;
    rot.innerHTML = '<span class="rot__w">' + words[0] + "</span>";
    rotTimer = setInterval(function () {
      var old = rot.querySelector(".rot__w:not(.out)");
      rotI = (rotI + 1) % words.length;
      var w = document.createElement("span");
      w.className = "rot__w"; w.textContent = words[rotI];
      if (old) { old.classList.add("out"); setTimeout(function () { old.remove(); }, 500); }
      rot.appendChild(w);
    }, 2600);
  }

  /* ---------- language ---------- */
  function setLang(l) {
    lang = LANGS.indexOf(l) < 0 ? "en" : l;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = t(el.dataset.i18n);
      if (typeof v === "string") el.innerHTML = v;        // dictionary is our own static text
    });
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.classList.toggle("is-on", b.dataset.lang === lang);
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
    });
    grid.querySelectorAll(".pc").forEach(function (a) {
      a.href = waLink(a.dataset.topic);
      a.querySelector(".pc__img").alt = plain(t(a.dataset.topic));   // photo description for Google Images
    });
    fillConfig(); fillSelect(); showService(svc, false); startRot();
    try { localStorage.setItem("psg-lang", lang); } catch (e) {}
  }
  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang); });
  });
  if (STATIC) {
    setLang(document.documentElement.lang);
  } else {                                   // source preview: ?lang= or the last choice
    var saved = null;
    try { saved = localStorage.getItem("psg-lang"); } catch (e) {}
    setLang(new URLSearchParams(location.search).get("lang") || saved || "en");
  }

  /* ---------- gallery slider: arrows + gentle autoplay ---------- */
  var slider = document.getElementById("slider"), auto;
  function slide(dir) {
    var step = slider.querySelector("figure").offsetWidth + 22;
    var atEnd = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 5;
    if (dir > 0 && atEnd) slider.scrollTo({ left: 0, behavior: "smooth" });
    else slider.scrollBy({ left: dir * step, behavior: "smooth" });
  }
  function startAuto() { clearInterval(auto); auto = setInterval(function () { slide(1); }, 3800); }
  document.getElementById("gPrev").addEventListener("click", function () { slide(-1); startAuto(); });
  document.getElementById("gNext").addEventListener("click", function () { slide(1); startAuto(); });
  slider.addEventListener("pointerenter", function () { clearInterval(auto); });
  slider.addEventListener("pointerleave", startAuto);
  startAuto();

  /* ---------- header + menu ---------- */
  var hdr = document.querySelector(".hdr");
  function onScroll() { hdr.classList.toggle("is-solid", window.scrollY > 20); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var burger = document.getElementById("burger"), nav = document.getElementById("nav");
  burger.addEventListener("click", function () {
    burger.setAttribute("aria-expanded", nav.classList.toggle("is-open"));
  });
  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); });
  });

  /* ---------- reveals: hero on load, the rest on scroll ---------- */
  document.querySelectorAll(".hero .reveal").forEach(function (el, i) {
    el.style.transitionDelay = 150 + i * 120 + "ms";
    requestAnimationFrame(function () { el.classList.add("is-in"); });
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var sibs = Array.prototype.slice.call(e.target.parentNode.children);
      e.target.style.transitionDelay = Math.min(sibs.indexOf(e.target), 7) * 90 + "ms";
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { threshold: .1, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach(function (el) { if (!el.closest(".hero")) io.observe(el); });
  var steps = document.getElementById("steps");
  new IntersectionObserver(function (e, o) {
    if (e[0].isIntersecting) { steps.classList.add("is-drawn"); o.disconnect(); }
  }, { threshold: .3 }).observe(steps);

  /* ---------- WhatsApp form ---------- */
  document.getElementById("waForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = ev.target, ok = true;
    ["name", "q"].forEach(function (n) {
      var bad = !f[n].value.trim();
      f[n].classList.toggle("is-bad", bad);
      if (bad) ok = false;
    });
    if (!ok) return;
    var birth = [f.dob.value, f.tob.value, f.pob.value.trim()].filter(Boolean).join(", ");
    var msg = t("wa_hello") +
      "\n" + t("wa_name") + ": " + f.name.value.trim() +
      (f.phone.value.trim() ? "\n" + t("wa_phone") + ": " + f.phone.value.trim() : "") +
      "\n" + t("wa_topic") + ": " + plain(t(f.topic.value)) +
      (birth ? "\n" + t("wa_dob") + ": " + birth : "") +
      "\n" + t("wa_q") + ": " + f.q.value.trim();
    window.open(waBase + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });

  document.getElementById("yr").textContent = new Date().getFullYear();
})();
