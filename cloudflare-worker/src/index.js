/**
 * Cloudflare Worker — reverse proxy for /app → Google Cloud backend
 *
 * Requests to exebone.com/app and exebone.com/app/* are transparently
 * proxied to GCP_BACKEND_URL (defined as an environment variable or
 * replaced here directly).
 *
 * Path rewriting:  exebone.com/app/foo  →  <GCP_BACKEND_URL>/foo
 *                  exebone.com/app       →  <GCP_BACKEND_URL>/
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Only intercept /app and /app/*
    if (!url.pathname.startsWith("/app")) {
      // Let everything else pass through to the origin (Cloudflare Pages / DNS)
      return fetch(request);
    }

    // Strip the /app prefix
    const stripped = url.pathname.slice("/app".length) || "/";

    // Build the target URL against the GCP backend
    const backendBase = (env.GCP_BACKEND_URL || "https://YOUR_GCP_SERVICE_URL").replace(/\/$/, "");
    const targetUrl = backendBase + stripped + url.search;

    // Forward the request preserving method, headers, and body
    const proxyRequest = new Request(targetUrl, {
      method: request.method,
      headers: request.headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
      redirect: "follow",
    });

    // Add an X-Forwarded-Host header so the backend knows the original host
    proxyRequest.headers.set("X-Forwarded-Host", url.hostname);

    return fetch(proxyRequest);
  },
};
