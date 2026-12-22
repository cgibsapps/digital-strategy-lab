/**
 * Cloudflare Pages Middleware for /macro-catalyst-engine/*
 * Keeps this private personal workbench completely unindexed by search engines.
 */
export async function onRequest(context) {
    const response = await context.next();
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
    headers.set('Cache-Control', 'private, no-store, max-age=0');
    headers.set('Referrer-Policy', 'no-referrer');
    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
    });
}
