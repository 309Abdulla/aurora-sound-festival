/* Shared responsive navigation for every Aurora page. */
"use strict";
(() => {
    const navToggle = document.getElementById("navToggle");
    const siteNav = document.getElementById("siteNav");
    if (navToggle && siteNav) {
        const closeNav = () => {
            siteNav.classList.remove("open");
            navToggle.setAttribute("aria-expanded", "false");
            navToggle.setAttribute("aria-label", "Open navigation");
        };
        navToggle.addEventListener("click", () => {
            const opening = !siteNav.classList.contains("open");
            siteNav.classList.toggle("open", opening);
            navToggle.setAttribute("aria-expanded", String(opening));
            navToggle.setAttribute("aria-label", opening ? "Close navigation" : "Open navigation");
        });
        siteNav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeNav));
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") closeNav();
        });
        window.addEventListener("resize", () => {
            if (window.innerWidth > 1280) closeNav();
        });
    }
})();
