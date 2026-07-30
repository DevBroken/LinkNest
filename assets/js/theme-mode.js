/* Applies theme before paint to prevent FOUC. Follows system if no manual preference saved. */
(function () {
    try {
        var pref = localStorage.getItem("devbroken-theme-pref") || "auto";
        var effective = pref === "auto"
            ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
            : pref;
        document.documentElement.setAttribute("data-theme", effective);
        document.documentElement.setAttribute("data-theme-pref", pref);
    } catch (e) {
        document.documentElement.setAttribute("data-theme", "dark");
        document.documentElement.setAttribute("data-theme-pref", "auto");
    }
})();
