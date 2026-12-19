const THEME_KEY = "common_thread_theme";
const VALID_THEMES = ["loom", "golden"];

export function getInitialTheme() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = (params.get("theme") || "").trim().toLowerCase();
    if (VALID_THEMES.includes(fromUrl)) return fromUrl;
    try {
        const stored = localStorage.getItem(THEME_KEY);
        if (VALID_THEMES.includes(stored)) return stored;
    } catch {
        // Ignore storage restrictions
    }
    return "loom";
}

export function applySharedTheme(themeId) {
    const valid = VALID_THEMES.includes(themeId) ? themeId : "loom";
    document.body.dataset.ctTheme = valid;
    try {
        localStorage.setItem(THEME_KEY, valid);
    } catch {
        // Ignore storage restrictions
    }
    if (window.history && typeof window.history.replaceState === "function") {
        const url = new URL(window.location.href);
        url.searchParams.set("theme", valid);
        window.history.replaceState({}, "", url.toString());
    }
    document.querySelectorAll("[data-ct-theme-btn]").forEach((btn) => {
        const active = btn.dataset.ctThemeBtn === valid;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    // Keep cross-links in series-bar carrying the active theme seamlessly
    document.querySelectorAll(".series-pill[href]").forEach((link) => {
        const base = link.getAttribute("href").split("?")[0];
        link.setAttribute("href", `${base}?theme=${encodeURIComponent(valid)}`);
    });
    return valid;
}

export function initThemeToggle() {
    const initial = getInitialTheme();
    applySharedTheme(initial);
    document.querySelectorAll("[data-ct-theme-btn]").forEach((btn) => {
        btn.addEventListener("click", () => {
            applySharedTheme(btn.dataset.ctThemeBtn);
        });
    });
}
