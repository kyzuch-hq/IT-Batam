/* IT Batam — interaksi utama: bahasa ID/EN, menu, galeri, formulir, animasi */
(function () {
  "use strict";
  var doc = document;
  var WA = "628566200002";
  var EMAIL = "support@it-batam.com";

  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }

  /* ---------- Bahasa ---------- */
  var lang = "id";
  function t(key) { var d = window.I18N && window.I18N[lang]; return d && d[key] != null ? d[key] : key; }

  function applyLang(l) {
    if (!window.I18N || !window.I18N[l]) l = "id";
    lang = l;
    doc.documentElement.lang = l;
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
    $$("[data-i18n-placeholder]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder"))); });
    $$(".lang-switch button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === l)); });
    // meta, title, alt teks gambar, label aksesibilitas
    var tk = doc.body.getAttribute("data-meta-title"), dk = doc.body.getAttribute("data-meta-desc");
    if (tk) doc.title = t(tk);
    var md = $('meta[name="description"]'); if (md && dk) md.setAttribute("content", t(dk));
    var ot = $('meta[property="og:title"]'); if (ot && tk) ot.setAttribute("content", t(tk));
    var od = $('meta[property="og:description"]'); if (od && dk) od.setAttribute("content", t(dk));
    var ol = $('meta[property="og:locale"]'); if (ol) ol.setAttribute("content", l === "en" ? "en_US" : "id_ID");
    $$(".shot").forEach(function (s) {
      var img = $("img", s), c = $(".cap span:last-child", s);
      if (img && c) img.setAttribute("alt", c.textContent);
    });
    var lbc = $("#lb-close"); if (lbc) lbc.setAttribute("aria-label", t("lb.close"));
    var tt = $("#to-top"); if (tt) tt.setAttribute("aria-label", t("totop"));
    var mt = $("#menu-toggle"); if (mt) mt.setAttribute("aria-label", t("menu.open"));
    store("itbatam-lang", l);
  }

  var qLang = (location.search.match(/[?&]lang=(id|en)/) || [])[1];
  var initial = qLang || store("itbatam-lang") || "id";
  if (initial !== "id") applyLang(initial); else lang = "id";
  $$(".lang-switch button").forEach(function (b) {
    b.addEventListener("click", function () { applyLang(b.getAttribute("data-lang")); });
  });

  /* ---------- Header & menu ---------- */
  var header = $("#site-header");
  var toTop = $("#to-top");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
    if (toTop) toTop.classList.toggle("show", window.scrollY > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  var toggle = $("#menu-toggle"), nav = $("#main-nav");
  function closeMenu() { if (nav) nav.classList.remove("open"); if (toggle) toggle.setAttribute("aria-expanded", "false"); doc.body.style.overflow = ""; }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      doc.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", closeMenu); });
  }
  $$(".has-sub > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = b.parentNode, open = li.classList.toggle("open");
      b.setAttribute("aria-expanded", String(open));
    });
  });
  doc.addEventListener("click", function (e) {
    $$(".has-sub.open").forEach(function (li) { if (!li.contains(e.target)) { li.classList.remove("open"); $("button", li).setAttribute("aria-expanded", "false"); } });
  });
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeMenu(); closeLightbox(); $$(".has-sub.open").forEach(function (li) { li.classList.remove("open"); }); }
  });

  /* ---------- Animasi muncul saat scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add("in"); }); }

  /* ---------- Hitung naik angka statistik ---------- */
  var counters = $$("[data-count]");
  if (counters.length && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = parseInt(el.getAttribute("data-count"), 10), n = 0, step = Math.max(1, Math.ceil(end / 30));
        var iv = setInterval(function () { n = Math.min(end, n + step); el.textContent = n; if (n >= end) clearInterval(iv); }, 35);
        co.unobserve(el);
      });
    }, { threshold: .6 });
    counters.forEach(function (c) { c.textContent = "0"; co.observe(c); });
  }

  /* ---------- Galeri: filter + lightbox ---------- */
  $$(".filter-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".filter-btn").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      var f = b.getAttribute("data-filter");
      $$(".shot, .case").forEach(function (s) { s.classList.toggle("hide", f !== "all" && s.getAttribute("data-cat") !== f); });
    });
  });
  var lb = $("#lightbox"), fig = $("#lb-fig");
  function openLightbox(shot) {
    if (!lb) return;
    var img = $("img", shot), cap = $(".cap span:last-child", shot).textContent;
    fig.innerHTML = "";
    if (img) { var i = doc.createElement("img"); i.src = img.src; i.alt = cap; fig.appendChild(i); }
    else { var p = doc.createElement("div"); p.className = "ph-big"; p.innerHTML = $(".ph", shot).innerHTML; fig.appendChild(p); }
    var fc = doc.createElement("figcaption"); fc.textContent = cap; fig.appendChild(fc);
    lb.classList.add("open"); doc.body.style.overflow = "hidden";
  }
  function closeLightbox() { if (lb && lb.classList.contains("open")) { lb.classList.remove("open"); doc.body.style.overflow = ""; } }
  $$(".shot").forEach(function (s) { s.addEventListener("click", function () { openLightbox(s); }); });
  if (lb) {
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.id === "lb-close") closeLightbox(); });
  }

  /* ---------- Formulir kontak -> WhatsApp / Email ---------- */
  var form = $("#contact-form");
  if (form) {
    var topicSel = $("#f-topic"), qTopic = (location.search.match(/[?&]layanan=([a-z]+)/) || [])[1];
    if (qTopic && topicSel) { $$("option", topicSel).forEach(function (o) { if (o.value === qTopic) topicSel.value = qTopic; }); }
    var err = $("#form-error");
    function compose() {
      var name = $("#f-name").value.trim(), email = $("#f-email").value.trim(), msg = $("#f-msg").value.trim();
      if (!name || !msg) { err.style.display = "block"; (name ? $("#f-msg") : $("#f-name")).focus(); return null; }
      err.style.display = "none";
      var topic = topicSel.options[topicSel.selectedIndex].textContent;
      var text = t("ct.msgpre") + " " + name + (email ? " (" + email + ")" : "") + ".\n" + t("ct.topic") + ": " + topic + "\n\n" + msg;
      return { name: name, text: text, topic: topic };
    }
    $("#send-wa").addEventListener("click", function () {
      var m = compose(); if (!m) return;
      window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(m.text), "_blank", "noopener");
    });
    $("#send-mail").addEventListener("click", function () {
      var m = compose(); if (!m) return;
      location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("IT Batam — " + m.topic) + "&body=" + encodeURIComponent(m.text);
    });
  }

  /* ---------- Cookie notice ---------- */
  var ck = $("#cookie");
  if (ck) {
    if (!store("itbatam-cookie")) setTimeout(function () { ck.classList.add("show"); }, 1200);
    $("#cookie-ok").addEventListener("click", function () { ck.classList.remove("show"); store("itbatam-cookie", "1"); });
    var cs = $("#cookie-settings"); if (cs) cs.addEventListener("click", function () { ck.classList.add("show"); });
  }

  /* ---------- Tahun otomatis ---------- */
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
