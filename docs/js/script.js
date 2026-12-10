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
 var delay = parseInt(entry.target.style.getPropertyValue("--reveal-delay"), 10) || 0;
 window.setTimeout(function () {
 entry.target.classList.add("is-visible");
 }, delay);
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
 Boot
 ---------------------------------------------------------- */
 function init() {
 initFooterYear();
 initNavbarScroll();
 initMobileNav();
 initScrollSpy();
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
