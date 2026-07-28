(function() {
    var root = document.documentElement;
    var buttons = document.querySelectorAll('[data-theme-btn]');
    var mql = window.matchMedia('(prefers-color-scheme: dark)');
    var metaTheme = document.querySelector('meta[name="theme-color"]');

    var themeColors = {
        dark: '#1a120c',
        dimmer: '#241d17',
        light: '#ede3d3'
    };

    function effectiveFor(pref) {
        return pref === 'auto' ? (mql.matches ? 'dark' : 'light') : pref;
    }

    function applyPref(pref) {
        var effective = effectiveFor(pref);
        root.setAttribute('data-theme', effective);
        root.setAttribute('data-theme-pref', pref);
        if (metaTheme) {
            metaTheme.setAttribute('content', themeColors[effective]);
        }
        try {
            localStorage.setItem('devbroken-theme-pref', pref);
        } catch (e) {}
        buttons.forEach(function(b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-theme-btn') === pref ? 'true' : 'false');
        });
    }

    var currentPref = root.getAttribute('data-theme-pref') || 'auto';
    applyPref(currentPref);

    buttons.forEach(function(b) {
        b.addEventListener('click', function() {
            applyPref(b.getAttribute('data-theme-btn'));
        });
    });

    /* Si la preferencia es "auto", sigue los cambios del sistema en vivo */
    mql.addEventListener('change', function() {
        if ((localStorage.getItem('devbroken-theme-pref') || 'auto') === 'auto') {
            applyPref('auto');
        }
    });

    var yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
})();
