/**
 * Cloudflare Pages Middleware for /upset-parlay-engine/*
 * Enforces noindex/nofollow privacy headers so this standalone route stays
 * completely unlisted from search engines and external crawlers.
 */
export async function onRequest(context) {
    const response = await context.next();
    const headers = new Headers(response.headers);

    headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Referrer-Policy', 'no-referrer');
    headers.set('X-Content-Type-Options', 'nosniff');

    const ct = headers.get('Content-Type') || '';
    if (ct.includes('text/html')) {
        headers.set('Cache-Control', 'no-store, max-age=0');
    }

    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
    });
}
