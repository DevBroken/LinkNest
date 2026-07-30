(function () {
    "use strict";

    var root = document.documentElement;
    var mql = window.matchMedia("(prefers-color-scheme: dark)");
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* =============================================
       THEME SYSTEM (3 states: auto, light, dark)
       ============================================= */
    var themeColors = {
        dark: "#0c0a09",
        light: "#f5f0e8"
    };

    function resolveTheme(pref) {
        if (pref === "auto") return mql.matches ? "dark" : "light";
        return pref;
    }

    var themeNames = { dark: "oscuro", light: "claro" };
    var announce = document.getElementById("theme-announce");

    function applyTheme(pref) {
        var effective = resolveTheme(pref);
        root.setAttribute("data-theme", effective);
        root.setAttribute("data-theme-pref", pref);
        if (metaTheme) metaTheme.setAttribute("content", themeColors[effective] || themeColors.dark);

        try { localStorage.setItem("devbroken-theme-pref", pref); } catch (e) {}

        document.querySelectorAll("[data-theme-btn]").forEach(function (b) {
            b.setAttribute("aria-pressed", b.getAttribute("data-theme-btn") === pref ? "true" : "false");
        });

        if (announce) announce.textContent = "Tema " + (themeNames[effective] || effective);
    }

    /* Initialize theme from storage or default */
    var savedPref = "auto";
    try { savedPref = localStorage.getItem("devbroken-theme-pref") || "auto"; } catch (e) {}
    applyTheme(savedPref);

    /* Theme button listeners */
    document.querySelectorAll("[data-theme-btn]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            applyTheme(btn.getAttribute("data-theme-btn"));
        });
    });

    /* Follow system changes when in auto mode */
    mql.addEventListener("change", function () {
        var currentPref = "auto";
        try { currentPref = localStorage.getItem("devbroken-theme-pref") || "auto"; } catch (e) {}
        if (currentPref === "auto") applyTheme("auto");
    });

    /* =============================================
       HEADER SCROLL STATE
       ============================================= */
    var header = document.getElementById("site-header");
    var headerObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                header.classList.toggle("scrolled", !entry.isIntersecting);
            });
        },
        { threshold: 0, rootMargin: "-1px 0px 0px 0px" }
    );
    if (header) headerObserver.observe(header);

    /* =============================================
       ENTRANCE ANIMATIONS
       ============================================= */
    function runEntrance() {
        var elements = [
            { el: header, delay: 100 },
            { el: document.getElementById("hero"), delay: 200 },
            { el: document.getElementById("separator"), delay: 450 }
        ];

        elements.forEach(function (item) {
            if (!item.el) return;
            setTimeout(function () {
                item.el.classList.add("visible");
            }, prefersReducedMotion ? 0 : item.delay);
        });
    }

    /* =============================================
       SCROLL-DRIVEN SECTION REVEALS
       ============================================= */
    var revealObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.08 }
    );

    document.querySelectorAll("section.group").forEach(function (section) {
        revealObserver.observe(section);
    });

    /* Footer reveal */
    var footer = document.querySelector(".site-footer");
    if (footer) revealObserver.observe(footer);

    /* =============================================
       CURSOR SPOTLIGHT ON LINK ROWS (throttled)
       ============================================= */
    if (!prefersReducedMotion) {
        var ticking = false;
        document.querySelectorAll(".link-row").forEach(function (row) {
            row.addEventListener("mousemove", function (e) {
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(function () {
                    var rect = row.getBoundingClientRect();
                    row.style.setProperty("--mouse-x", (e.clientX - rect.left) + "px");
                    row.style.setProperty("--mouse-y", (e.clientY - rect.top) + "px");
                    ticking = false;
                });
            });
        });
    }

    /* =============================================
       VISITED LINKS
       ============================================= */
    try {
        var visited = JSON.parse(localStorage.getItem("devbroken-visited") || "[]");
        document.querySelectorAll(".link-row").forEach(function (row) {
            var href = row.getAttribute("href");
            if (visited.indexOf(href) !== -1) {
                row.classList.add("is-visited");
            }
            row.addEventListener("click", function () {
                if (visited.indexOf(href) === -1) {
                    visited.push(href);
                    try { localStorage.setItem("devbroken-visited", JSON.stringify(visited)); } catch (e) {}
                }
            });
        });
    } catch (e) {}

    /* =============================================
       YEAR
       ============================================= */
    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* =============================================
       INIT
       ============================================= */
    runEntrance();
})();
