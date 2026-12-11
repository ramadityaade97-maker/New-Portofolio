/* ============================================================
 RAMA ADITYA PORTFOLIO INTERACTIONS
 ------------------------------------------------------------
 - Navbar scroll state
 - Mobile navigation (accessible, keyboard friendly)
 - Scroll spy for active navigation links
 - Reveal-on-scroll animations (IntersectionObserver)
 - Hero parallax
 - Dynamic footer year
 All effects respect the user's "prefers-reduced-motion" setting.
 ============================================================ */

(function () {
 "use strict";

 var doc = document.documentElement;

 /* Switch from the no-JS fallback to the enhanced experience */
 doc.classList.remove("no-js");
 doc.classList.add("js");

 var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

 function prefersReducedMotion() {
 return reduceMotionQuery.matches;
 }

 /* ----------------------------------------------------------
 Footer year
 ---------------------------------------------------------- */
 function initFooterYear() {
 var yearEl = document.getElementById("current-year");
 if (yearEl) {
 yearEl.textContent = String(new Date().getFullYear());
 }
 }

 /* ----------------------------------------------------------
 Navbar scroll state
 ---------------------------------------------------------- */
 function initNavbarScroll() {
 var header = document.getElementById("site-header");
 if (!header) return;

 var previousState = null;

 function updateHeader() {
 var isScrolled = window.scrollY > 24;
 if (isScrolled !== previousState) {
 header.classList.toggle("is-scrolled", isScrolled);
 previousState = isScrolled;
 }
 }

 updateHeader();
 window.addEventListener("scroll", updateHeader, { passive: true });
 }

 /* ----------------------------------------------------------
 Mobile navigation
 ---------------------------------------------------------- */
 function initMobileNav() {
 var toggle = document.getElementById("nav-toggle");
 var menu = document.getElementById("nav-menu");
 if (!toggle || !menu) return;

 var mq = window.matchMedia("(max-width: 900px)");
 var lastFocused = null;

 function isOpen() {
 return toggle.getAttribute("aria-expanded") === "true";
 }

 function openMenu() {
 lastFocused = document.activeElement;
 toggle.setAttribute("aria-expanded", "true");
 toggle.setAttribute("aria-label", "Tutup menu navigasi");
 menu.classList.add("is-open");
 document.body.classList.add("is-locked");

 var firstLink = menu.querySelector("a");
 if (firstLink) {
 window.setTimeout(function () {
 firstLink.focus({ preventScroll: true });
 }, 120);
 }
 }

 function closeMenu(returnFocus) {
 toggle.setAttribute("aria-expanded", "false");
 toggle.setAttribute("aria-label", "Buka menu navigasi");
 menu.classList.remove("is-open");
 document.body.classList.remove("is-locked");

 if (returnFocus) {
 var focusTarget =
 lastFocused &&
 lastFocused !== document.body &&
 typeof lastFocused.focus === "function"
 ? lastFocused
 : toggle;
 focusTarget.focus({ preventScroll: true });
 }
 lastFocused = null;
 }

 toggle.addEventListener("click", function () {
 if (isOpen()) {
 closeMenu(true);
 } else {
 openMenu();
 }
 });

 /* Close after choosing a destination and hand focus to the target */
 menu.addEventListener("click", function (event) {
 var link = event.target.closest("a");
 if (!link) return;

 if (isOpen()) {
 closeMenu(false);
 }

 var href = link.getAttribute("href");
 if (!href || href.charAt(0) !== "#" || href.length < 2) return;

 var target = document.querySelector(href);
 if (!target) return;

 if (!target.hasAttribute("tabindex")) {
 target.setAttribute("tabindex", "-1");
 }
 target.focus({ preventScroll: true });
 });

 /* Escape closes + basic focus trap while open */
 document.addEventListener("keydown", function (event) {
 if (!isOpen()) return;

 if (event.key === "Escape") {
 event.preventDefault();
 closeMenu(true);
 return;
 }

 if (event.key !== "Tab") return;

 var focusable = menu.querySelectorAll("a[href], button:not([disabled])");
 if (!focusable.length) return;

 var first = focusable[0];
 var last = focusable[focusable.length - 1];

 if (event.shiftKey && document.activeElement === first) {
 event.preventDefault();
 last.focus();
 } else if (!event.shiftKey && document.activeElement === last) {
 event.preventDefault();
 first.focus();
 }
 });

 /* Reset state when leaving the mobile breakpoint */
 function handleBreakpointChange(event) {
 if (!event.matches && isOpen()) {
 closeMenu(false);
 }
 }

 if (typeof mq.addEventListener === "function") {
 mq.addEventListener("change", handleBreakpointChange);
 } else if (typeof mq.addListener === "function") {
 mq.addListener(handleBreakpointChange);
 }
 }

 /* ----------------------------------------------------------
 Scroll spy highlights the section currently in view
 ---------------------------------------------------------- */
 function initScrollSpy() {
 var links = Array.prototype.slice.call(
 document.querySelectorAll(".nav__link")
 );
 if (!links.length) return;

 var sections = links
 .map(function (link) {
 var id = link.getAttribute("href");
 if (!id || id.charAt(0) !== "#") return null;
 var section = document.querySelector(id);
 return section ? { link: link, section: section } : null;
 })
 .filter(Boolean);

 if (!sections.length) return;

 var header = document.getElementById("site-header");
 var ticking = false;

 function setActive(activeLink) {
 links.forEach(function (link) {
 var isActive = link === activeLink;
 link.classList.toggle("is-active", isActive);
 if (isActive) {
 link.setAttribute("aria-current", "true");
 } else {
 link.removeAttribute("aria-current");
 }
 });
 }

 function update() {
 ticking = false;

 var headerHeight = header ? header.offsetHeight : 0;
 var marker = window.scrollY + headerHeight + window.innerHeight * 0.25;
 var current = sections[0];

 sections.forEach(function (item) {
 if (item.section.offsetTop <= marker) {
 current = item;
 }
 });

 /* At the very bottom, force the last section to be active */
 var atBottom =
 window.innerHeight + window.scrollY >=
 document.documentElement.scrollHeight - 2;

 if (atBottom) {
 current = sections[sections.length - 1];
 }

 setActive(current.link);
 }

 function onScroll() {
 if (!ticking) {
 ticking = true;
 window.requestAnimationFrame(update);
 }
 }

 update();
 window.addEventListener("scroll", onScroll, { passive: true });
 window.addEventListener("resize", onScroll, { passive: true });
 }

 /* ----------------------------------------------------------
 Reveal on scroll
 ---------------------------------------------------------- */
 function initRevealAnimations() {
 var revealEls = Array.prototype.slice.call(
 document.querySelectorAll(".reveal")
 );
 if (!revealEls.length) return;

 /* Stagger elements that share the same parent */
 revealEls.forEach(function (el) {
 var parent = el.parentElement;
 if (!parent) return;

 var siblings = Array.prototype.filter.call(
 parent.children,
 function (child) {
 return child.classList.contains("reveal");
 }
 );

 if (siblings.length > 1) {
 var index = siblings.indexOf(el);
 el.style.setProperty(
 "--reveal-delay",
 Math.min(index * 110, 520) + "ms"
 );
 }
 });

 if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
 revealEls.forEach(function (el) {
 el.classList.add("is-visible");
 });
 return;
 }

 var observer = new IntersectionObserver(
 function (entries) {
 entries.forEach(function (entry) {
 if (entry.isIntersecting) {
 entry.target.classList.add("is-visible");
 observer.unobserve(entry.target);
 }
 });
 },
 {
 threshold: 0.14,
 rootMargin: "0px 0px -10% 0px",
 }
 );

 revealEls.forEach(function (el) {
 observer.observe(el);
 });
 }

 /* ----------------------------------------------------------
 Hero parallax
 ---------------------------------------------------------- */
 function initHeroParallax() {
 var hero = document.getElementById("home");
 var heroBg = hero ? hero.querySelector(".hero__bg") : null;
 if (!hero || !heroBg) return;
 if (prefersReducedMotion()) return;

 var ticking = false;

 function update() {
 ticking = false;
 var offset = window.scrollY;
 var heroHeight = hero.offsetHeight;

 if (offset > heroHeight) return;

 heroBg.style.transform =
 "translate3d(0, " + (offset * 0.18).toFixed(2) + "px, 0)";
 }

 function onScroll() {
 if (!ticking) {
 ticking = true;
 window.requestAnimationFrame(update);
 }
 }

 window.addEventListener("scroll", onScroll, { passive: true });
 update();
 }

 /* ----------------------------------------------------------
 Re-run motion-dependent setups when the preference changes
 ---------------------------------------------------------- */
 function initMotionPreferenceWatcher() {
 function handleChange() {
 if (prefersReducedMotion()) {
 document.querySelectorAll(".reveal").forEach(function (el) {
 el.classList.add("is-visible");
 });
 var heroBg = document.querySelector(".hero__bg");
 if (heroBg) heroBg.style.transform = "";
 }
 }

 if (typeof reduceMotionQuery.addEventListener === "function") {
 reduceMotionQuery.addEventListener("change", handleChange);
 } else if (typeof reduceMotionQuery.addListener === "function") {
 reduceMotionQuery.addListener(handleChange);
 }
 }

 /* ----------------------------------------------------------
   Smooth scroll (wheel easing with slight delay)
   - Desktop pointer devices only, respects reduced motion
 ---------------------------------------------------------- */
 function initSmoothScroll() {
  if (prefersReducedMotion()) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;
  if (window.matchMedia("(pointer: coarse)").matches) return;

  var root = document.documentElement;
  var current = window.scrollY;
  var targetY = window.scrollY;
  var maxScroll = 0;
  var running = false;
  var rafId = 0;
  var wheelActive = false;
  var wheelTimer = 0;
  var anchorAnimId = 0;
  var ease = 0.065; // smaller = more delay/smoother feel

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }
  function updateMax() { maxScroll = Math.max(0, root.scrollHeight - window.innerHeight); }
  function stopWheelMode() {
   wheelActive = false;
   if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
   running = false;
   current = window.scrollY;
   targetY = window.scrollY;
  }
  function raf() {
   if (!wheelActive) { running = false; rafId = 0; return; }
   current += (targetY - current) * ease;
   if (Math.abs(targetY - current) < 0.5) {
    current = targetY;
    window.scrollTo(0, current);
    running = false;
    rafId = 0;
    return;
   }
   window.scrollTo(0, current);
   rafId = requestAnimationFrame(raf);
  }
  function start() { if (!running) { running = true; rafId = requestAnimationFrame(raf); } }

  window.addEventListener("scroll", function () {
   if (!wheelActive) { current = window.scrollY; targetY = window.scrollY; }
  }, { passive: true });
  window.addEventListener("resize", function () {
   updateMax();
   targetY = clamp(targetY, 0, maxScroll);
   current = clamp(current, 0, maxScroll);
  }, { passive: true });

  window.addEventListener("wheel", function (e) {
   if (e.ctrlKey || e.defaultPrevented) return;
   if (document.body.classList.contains("is-locked")) return;
   var el = e.target;
   while (el && el !== document.body && el !== document.documentElement) {
    var style = window.getComputedStyle(el);
    var oy = style.overflowY;
    var canScroll = (oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight;
    if (canScroll) {
     var atTop = el.scrollTop <= 0 && e.deltaY < 0;
     var atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && e.deltaY > 0;
     if (!atTop && !atBottom) return;
    }
    el = el.parentElement;
   }
   e.preventDefault();
   if (anchorAnimId) { cancelAnimationFrame(anchorAnimId); anchorAnimId = 0; }
   updateMax();
   wheelActive = true;
   clearTimeout(wheelTimer);
   wheelTimer = setTimeout(stopWheelMode, 180);
   current = window.scrollY;
   if (!running) targetY = current;
   var delta = e.deltaY;
   if (e.deltaMode === 1) delta *= 40;
   else if (e.deltaMode === 2) delta *= window.innerHeight;
   targetY = clamp(targetY + delta, 0, maxScroll);
   start();
  }, { passive: false });

  document.addEventListener("click", function (e) {
   var link = e.target.closest('a[href^="#"]');
   if (!link) return;
   var href = link.getAttribute("href");
   if (!href || href.length < 2) return;
   var dest = document.querySelector(href);
   if (!dest) return;
   e.preventDefault();
   updateMax();
   var header = document.getElementById("site-header");
   var offset = header ? header.offsetHeight + 20 : 20;
   var top = clamp(dest.getBoundingClientRect().top + window.scrollY - offset, 0, maxScroll);
   var startY = window.scrollY;
   var dist = top - startY;
   var duration = Math.min(1100, Math.max(650, Math.abs(dist) * 0.45));
   var startTime = null;
   var delay = 140; // slight delay before motion starts
   wheelActive = false;
   if (rafId) { cancelAnimationFrame(rafId); rafId = 0; running = false; }
   if (anchorAnimId) { cancelAnimationFrame(anchorAnimId); anchorAnimId = 0; }
   function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
   function step(ts) {
    if (!startTime) startTime = ts;
    var elapsed = ts - startTime - delay;
    if (elapsed < 0) { anchorAnimId = requestAnimationFrame(step); return; }
    var p = Math.min(1, elapsed / duration);
    var y = startY + dist * easeInOutCubic(p);
    window.scrollTo(0, y);
    current = y; targetY = y;
    if (p < 1) { anchorAnimId = requestAnimationFrame(step); } else { anchorAnimId = 0; }
   }
   anchorAnimId = requestAnimationFrame(step);
   if (history.pushState) history.pushState(null, "", href);
  });

  root.style.scrollBehavior = "auto";
 }


 /* ----------------------------------------------------------
  Journey filters
 ---------------------------------------------------------- */
 function initJourneyFilters() {
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.journey__filter[data-filter]'));
  var items = Array.prototype.slice.call(document.querySelectorAll('.journey-item[data-category]'));
  if (!buttons.length || !items.length) return;

  function apply(filter) {
   items.forEach(function (item) {
    var cat = item.getAttribute('data-category');
    var show = filter === 'all' || cat === filter;
    item.classList.toggle('is-hidden', !show);
   });
   buttons.forEach(function (btn) {
    var active = btn.getAttribute('data-filter') === filter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
   });
  }

  buttons.forEach(function (btn) {
   btn.setAttribute('aria-pressed', btn.classList.contains('is-active') ? 'true' : 'false');
   btn.addEventListener('click', function () {
    apply(btn.getAttribute('data-filter') || 'all');
   });
  });
 }

 /* ----------------------------------------------------------
  Project case-study modal
 ---------------------------------------------------------- */
 function initProjectModal() {
  var modal = document.getElementById('project-modal');
  if (!modal) return;

  var closeBtns = Array.prototype.slice.call(modal.querySelectorAll('[data-project-close]'));
  var openBtns = Array.prototype.slice.call(document.querySelectorAll('[data-project-open]'));
  var img = document.getElementById('project-modal-image');
  var indexEl = document.getElementById('project-modal-index');
  var metaEl = document.getElementById('project-modal-meta');
  var titleEl = document.getElementById('project-modal-title');
  var descEl = document.getElementById('project-modal-desc');
  var problemEl = document.getElementById('project-modal-problem');
  var solutionEl = document.getElementById('project-modal-solution');
  var resultEl = document.getElementById('project-modal-result');
  var tagsEl = document.getElementById('project-modal-tags');
  var liveEl = document.getElementById('project-modal-live');
  var sourceEl = document.getElementById('project-modal-source');
  var lastFocused = null;

  var data = {
   'ina-buket': {
    index: '01 /', meta: 'Website · 2026', title: 'INA BUKET Flower Atelier',
    desc: 'Website katalog dan pemesanan buket bunga untuk Ina Buket di Bali. Menampilkan koleksi produk, galeri, testimoni, serta alur pemesanan yang memudahkan pelanggan memilih buket sesuai momen.',
    problem: 'Katalog dan pemesanan buket masih kurang rapi, sehingga calon pelanggan kesulitan melihat pilihan dan melakukan pemesanan dengan cepat.',
    solution: 'Membangun website katalog yang visual-first dengan struktur produk, galeri, testimoni, dan CTA pemesanan yang jelas agar alur pilih–order jadi lebih sederhana.',
    result: 'Pelanggan dapat menelusuri koleksi buket dengan lebih mudah dan langsung terhubung ke alur pemesanan sesuai momen yang dibutuhkan.',
    image: 'assets/images/project-ina-buket-1.jpg', alt: 'Tampilan website INA BUKET Flower Atelier Bali',
    tags: ['HTML', 'CSS', 'JavaScript'],
    live: 'https://ina-buket-production.up.railway.app/',
    source: 'https://github.com/ramadityaade97-maker/INA-BUKET'
   },
   'pengembangan-sdm': {
    index: '02 /', meta: 'Website · 2026', title: 'Pengembangan SDM',
    desc: 'Website profil dan informasi program Divisi Pengembangan SDM Denpasar Institute. Menyajikan layanan pelatihan, diklat, asesmen kompetensi, dan pengembangan karier dalam tampilan yang terstruktur dan informatif.',
    problem: 'Informasi layanan pengembangan SDM tersebar dan belum tersaji dalam format yang mudah dipahami oleh audiens.',
    solution: 'Mendesain website profil yang merangkum layanan pelatihan, diklat, asesmen, dan pengembangan karier dengan hierarki konten yang jelas.',
    result: 'Informasi program lebih mudah diakses, dipahami, dan dipresentasikan secara profesional kepada calon peserta maupun mitra.',
    image: 'assets/images/project-pengembangan-sdm.png', alt: 'Tampilan website Divisi Pengembangan SDM Denpasar Institute',
    tags: ['HTML', 'CSS', 'JavaScript'],
    live: 'https://ramadityaade97-maker.github.io/pengembangan-sdm/?v=3',
    source: 'https://github.com/ramadityaade97-maker/pengembangan-sdm'
   },
   'web-presentasi': {
    index: '03 /', meta: 'Web Presentation · 2026', title: 'Web Presentasi PKL',
    desc: 'Website presentasi interaktif untuk laporan PKL di PT Indo Apps Solusindo. Berisi profil perusahaan, proyek, dokumentasi tugas, dan materi presentasi yang disusun rapi dalam tampilan web yang mudah dijelajahi.',
    problem: 'Materi laporan PKL perlu disampaikan dengan cara yang lebih rapi, menarik, dan mudah dinavigasi dibanding presentasi statis biasa.',
    solution: 'Membuat web presentasi interaktif yang menyusun profil perusahaan, proyek, dokumentasi tugas, dan materi laporan dalam alur yang enak dijelajahi.',
    result: 'Presentasi PKL terasa lebih profesional dan membantu audiens memahami proses, kontribusi, dan hasil kerja dengan lebih jelas.',
    image: 'assets/images/project-web-presentasi.png', alt: 'Tampilan website Web Presentasi PKL PT Indo Apps Solusindo',
    tags: ['HTML', 'CSS', 'JavaScript'],
    live: 'https://ramadityaade97-maker.github.io/web-presentasi/',
    source: 'https://github.com/ramadityaade97-maker/web-presentasi'
   }
  };

  function render(id) {
   var item = data[id];
   if (!item) return;
   indexEl.textContent = item.index;
   metaEl.textContent = item.meta;
   titleEl.textContent = item.title;
   descEl.textContent = item.desc;
   problemEl.textContent = item.problem;
   solutionEl.textContent = item.solution;
   resultEl.textContent = item.result;
   img.src = item.image;
   img.alt = item.alt;
   liveEl.href = item.live;
   sourceEl.href = item.source;
   tagsEl.innerHTML = '';
   item.tags.forEach(function (tag) {
    var li = document.createElement('li');
    li.className = 'tag';
    li.textContent = tag;
    tagsEl.appendChild(li);
   });
  }

  function getFocusable() {
   return Array.prototype.slice.call(
    modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
   ).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }

  function open(id, trigger) {
   render(id);
   lastFocused = trigger || document.activeElement;
   modal.classList.add('is-open');
   modal.setAttribute('aria-hidden', 'false');
   document.body.classList.add('is-locked');
   var focusables = getFocusable();
   (focusables[0] || modal).focus({ preventScroll: true });
  }

  function close() {
   modal.classList.remove('is-open');
   modal.setAttribute('aria-hidden', 'true');
   document.body.classList.remove('is-locked');
   if (lastFocused && typeof lastFocused.focus === 'function') {
    lastFocused.focus({ preventScroll: true });
   }
  }

  openBtns.forEach(function (btn) {
   btn.addEventListener('click', function () { open(btn.getAttribute('data-project-open'), btn); });
  });
  closeBtns.forEach(function (btn) { btn.addEventListener('click', close); });

  document.addEventListener('keydown', function (e) {
   if (!modal.classList.contains('is-open')) return;
   if (e.key === 'Escape') { e.preventDefault(); close(); return; }
   if (e.key === 'Tab') {
    var focusables = getFocusable();
    if (!focusables.length) { e.preventDefault(); return; }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
   }
  });
 }

 /* ----------------------------------------------------------
  Scroll progress bar (micro-interaction)
 ---------------------------------------------------------- */
 function initScrollProgress() {
  var bar = document.getElementById('nav-progress-bar');
  if (!bar) return;
  var ticking = false;
  function update() {
   ticking = false;
   var doc = document.documentElement;
   var max = doc.scrollHeight - window.innerHeight;
   var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
   bar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
 }

 /* ----------------------------------------------------------
  Journey lightbox (journal view)
 ---------------------------------------------------------- */
 function initJourneyLightbox() {
  var lightbox = document.getElementById('journey-lightbox');
  var triggers = Array.prototype.slice.call(document.querySelectorAll('.journey-item__media'));
  if (!lightbox || !triggers.length) return;

  var closeBtns = Array.prototype.slice.call(lightbox.querySelectorAll('[data-lightbox-close]'));
  var prevBtn = document.getElementById('lightbox-prev');
  var nextBtn = document.getElementById('lightbox-next');
  var imgEl = document.getElementById('lightbox-image');
  var counterEl = document.getElementById('lightbox-counter');
  var typeEl = document.getElementById('lightbox-type');
  var titleEl = document.getElementById('lightbox-title');
  var locEl = document.getElementById('lightbox-location-text');
  var descEl = document.getElementById('lightbox-desc');
  var noteEl = document.getElementById('lightbox-note');
  var coordsEl = document.getElementById('lightbox-coords');
  var lastFocused = null;
  var current = 0;

  var items = triggers.map(function (a) {
   var card = a.closest('.journey-item');
   var img = a.querySelector('img');
   var title = card ? card.querySelector('.journey-item__title') : null;
   var loc = card ? card.querySelector('.journey-item__location') : null;
   var desc = card ? card.querySelector('.journey-item__desc') : null;
   var note = card ? card.querySelector('.journey-item__note') : null;
   var coords = card ? card.querySelector('.journey-item__coords') : null;
   var type = card ? card.querySelector('.journey-item__type') : null;
   var noteText = note ? note.textContent.replace(/^\s*Catatan:\s*/i, '').trim() : '';
   var locText = loc ? loc.textContent.trim() : '';
   var coordsText = coords ? coords.textContent.replace(/◎/g, '').trim() : '';
   return {
    src: a.getAttribute('href') || (img ? img.getAttribute('src') : ''),
    alt: img ? img.getAttribute('alt') : '',
    title: title ? title.textContent.trim() : '',
    location: locText,
    desc: desc ? desc.textContent.trim() : '',
    note: noteText,
    coords: coordsText,
    type: type ? type.textContent.trim() : ''
   };
  });

  function render(index) {
   current = (index + items.length) % items.length;
   var item = items[current];
   imgEl.src = item.src;
   imgEl.alt = item.alt;
   counterEl.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
   typeEl.textContent = item.type;
   titleEl.textContent = item.title;
   locEl.textContent = item.location;
   descEl.textContent = item.desc;
   noteEl.textContent = item.note;
   coordsEl.textContent = item.coords ? ('◎ ' + item.coords) : '';
  }

  function getFocusable() {
   return Array.prototype.slice.call(
    lightbox.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')
   ).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }

  function open(index, trigger) {
   render(index);
   lastFocused = trigger || document.activeElement;
   lightbox.classList.add('is-open');
   lightbox.setAttribute('aria-hidden', 'false');
   document.body.classList.add('is-locked');
   var focusables = getFocusable();
   (focusables[0] || lightbox).focus({ preventScroll: true });
  }

  function close() {
   lightbox.classList.remove('is-open');
   lightbox.setAttribute('aria-hidden', 'true');
   document.body.classList.remove('is-locked');
   imgEl.src = '';
   if (lastFocused && typeof lastFocused.focus === 'function') {
    lastFocused.focus({ preventScroll: true });
   }
  }

  function move(step) { render(current + step); }

  triggers.forEach(function (a, i) {
   a.addEventListener('click', function (e) {
    e.preventDefault();
    open(i, a);
   });
  });

  closeBtns.forEach(function (btn) { btn.addEventListener('click', close); });
  if (prevBtn) prevBtn.addEventListener('click', function () { move(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { move(1); });

  document.addEventListener('keydown', function (e) {
   if (!lightbox.classList.contains('is-open')) return;
   if (e.key === 'Escape') { e.preventDefault(); close(); return; }
   if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); return; }
   if (e.key === 'ArrowRight') { e.preventDefault(); move(1); return; }
   if (e.key === 'Tab') {
    var focusables = getFocusable();
    if (!focusables.length) { e.preventDefault(); return; }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
   }
  });
 }
 /* ----------------------------------------------------------
  Boot
 ---------------------------------------------------------- */
 function init() {
  initFooterYear();
  initNavbarScroll();
  initMobileNav();
  initSmoothScroll();
  initScrollSpy();
  initJourneyFilters();
  initJourneyLightbox();
  initProjectModal();
  initScrollProgress();
  initRevealAnimations();
  initHeroParallax();
  initMotionPreferenceWatcher();
 }

if (document.readyState === "loading") {
 document.addEventListener("DOMContentLoaded", init);
 } else {
 init();
 }
})();
