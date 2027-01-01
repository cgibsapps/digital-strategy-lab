/* Gate-aware How It's Built / X-Ray re-sync helper (paste/merge into lab-blueprint-drawer.js) */
export function wireGateAwareBlueprintSync(drawerApi) {
    const resync = () => {
        if (typeof drawerApi.refreshForActiveTarget === 'function') {
            drawerApi.refreshForActiveTarget();
        }
    };
    window.addEventListener('hashchange', resync);
    window.addEventListener('popstate', resync);
    const obs = new MutationObserver(() => {
        const unlocked = !document.querySelector('[data-auth-gate]:not([hidden]), .auth-gate:not([hidden]), #passkeyGate:not([hidden])');
        if (unlocked) resync();
    });
    if (document.body) {
        obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    }
    return () => {
        obs.disconnect();
        window.removeEventListener('hashchange', resync);
        window.removeEventListener('popstate', resync);
    };
}
