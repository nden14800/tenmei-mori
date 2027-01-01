const SITE_OVERVIEW = "# 運勢・天命乃杜\n\nOfficial site: https://tenmei-mori.pages.dev/\n\n運勢・天命乃杜 is a free Japanese browser-based fortune-drawing site. Visitors can draw a 12-level omikuji without registering. The site also offers zodiac/blood-type readings, AI dream interpretation and worry consultation, personal history and amulets, statistics, rankings, articles, and a public status page.\n\n## Agent resources\n- API catalog: https://tenmei-mori.pages.dev/.well-known/api-catalog\n- Public read-only OpenAPI: https://tenmei-mori.pages.dev/openapi.json\n- API guide: https://tenmei-mori.pages.dev/docs/agents/api.md\n- Auth guide: https://tenmei-mori.pages.dev/auth.md\n- OAuth Protected Resource Metadata: https://tenmei-mori.pages.dev/.well-known/oauth-protected-resource\n- OAuth authorization-server capability status (OAuth unavailable): https://tenmei-mori.pages.dev/.well-known/oauth-authorization-server\n- Status page: https://tenmei-mori-status.pages.dev/\n- Monitor endpoint: https://tenmei-mori.pages.dev/status/api/monitors/status\n\nHuman sign-in is available in the website UI, but no public OAuth/OIDC agent authorization server is currently operated. DNS-AID records and DNSSEC are not published for the pages.dev hostname. A read-only MCP server is available at https://tenmei-mori-mcp.nden14800.workers.dev/mcp. AI generation endpoints may consume quota and should not be invoked automatically.\n";
const LINK_HEADER = '</.well-known/api-catalog>; rel="api-catalog", </openapi.json>; rel="service-desc", </docs/agents/api.md>; rel="service-doc", </auth.md>; rel="describedby", </.well-known/oauth-protected-resource>; rel="describedby", </.well-known/oauth-authorization-server>; rel="describedby", </status/api/monitors/status>; rel="status", </.well-known/agent-skills/index.json>; rel="describedby", </.well-known/mcp/server-card.json>; rel="describedby"';

const SCRIPT_HASH_SOURCES = ["'sha256-35ITBWgSQZCYVzuusA31fpXDf/+X6GIXESfmVDjgP6A='","'sha256-+q+dLJVOG3nBKad1erg0yHHTFKeYn0P3/iM/STUC7hU='","'sha256-8RqlnD4ssieRB2hPqa5VDwTQQxH9mhZj70b5vFlTd+U='","'sha256-o7sDABqdtElwbx5O+GewKIYyyHczGgN8Z1rGbX1gHos='","'sha256-ML1WLMvbb9GPXxGUIvAZLJDAbd1AB7tAQM6EOzEm7hE='","'sha256-D6o+N5iycr3r5QA55DzeVRasQSvrXZy4pEmD3tljIxw='","'sha256-t1bUqCUU84a9psi33cgWlJDUcOug1mpc+a3ttxXXbGk='","'sha256-OMWD6k/E68+t/kj5RHU1YbY+rLfLz1PUCGkGdcuSEZY='","'sha256-ffDj56kcNFQntc5rAXGAXAs2FhKq9MWX4lagjVd/+Ag='","'sha256-up1tdYikDQ9NfplSCOlR0xJefZUEtjaBIfR4C4VqVEw='","'sha256-dst6GHG3KcqBw5QIlSpbPaCBQ/MC/lH1smeZdJ3lggY='","'sha256-7MXYVKcTBrch5JMkapklZJ7H1c9SuV3eF5jZsFMim08='","'sha256-B36PkeBTOUXxBgZHIImuQcrWFwzqZ5godMxGqqH37Jk='","'sha256-W4vOFzOUw84cl3iCkpbIZpM11g3hCoOktEyMa8WYMdY='","'sha256-4t6ZptC+vd52Inqkk3U1i9mhDD/YEbMnLMXNokSV72g='","'sha256-enyl9kZnFTFp4XWrpoJOBBP/tVwyvzsMy6XtAEk4mqc='","'sha256-5dzIEYfgcfzFkUHrSpbQt+PMzYsJr4xsAiH2IOVSj4I='","'sha256-u/rjD2IRz3sFf3sFRWcUkqlzQG7wHA4qSIcCn1j9sAM='","'sha256-FyuAls+FBUAe4sFuNbKW5sZa7grZ9K0P15HZJf/4csk='","'sha256-elaMQdcYIVkrRpzQKTB+3wpHDsPwX4PRowLMXyXa8cU='","'sha256-ZQ65GjNzTlnNWqQ8UaAQhnBalOFaKpuMWBZirBnNEFc='"];

// Scheduled publishing gate. Article index/body JSON and the AI guide
// knowledge JSON may carry publishAt (an ISO instant with its UTC offset).
// Until that instant the served copy must not contain the future article or
// the post-publish wording, so counts, lists, search and the AI guide all
// stay consistent on both sides of the boundary. The next publish instant
// is returned in a header so an already-open page can reveal the article
// at the boundary without a manual refresh.
const SCHEDULED_JSON_PATHS = new Set([
  "/assets/data/articles-index.json",
  "/assets/data/news-articles.json",
  "/assets/data/column-articles.json",
  "/assets/data/ai-guide-knowledge.json"
]);
const SCHEDULED_CACHE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function scheduledPublishTime(value) {
  const time = typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isFinite(time) ? time : null;
}

export function gateScheduledJson(pathname, payload, now) {
  if (!payload || typeof payload !== "object") return null;
  const futureTimes = [];
  let gated = false;
  const noteTime = (time) => {
    if (time === null) return;
    if (time > now) futureTimes.push(time);
    if (time > now - SCHEDULED_CACHE_WINDOW_MS) gated = true;
  };
  const visibleOnly = (items) => items.filter((item) => {
    const time = scheduledPublishTime(item && item.publishAt);
    noteTime(time);
    return time === null || time <= now;
  });

  if (pathname === "/assets/data/articles-index.json") {
    if (!Array.isArray(payload.news) || !Array.isArray(payload.columns)) return null;
    payload.news = visibleOnly(payload.news);
    payload.columns = visibleOnly(payload.columns);
  } else if (pathname === "/assets/data/news-articles.json" || pathname === "/assets/data/column-articles.json") {
    if (!Array.isArray(payload.articles)) return null;
    payload.articles = visibleOnly(payload.articles);
  } else if (pathname === "/assets/data/ai-guide-knowledge.json") {
    if (!Array.isArray(payload.entries)) return null;
    const topTime = scheduledPublishTime(payload.publishAt);
    noteTime(topTime);
    if (topTime !== null && topTime <= now && typeof payload.updatedAtAfterPublish === "string") {
      payload.updatedAt = payload.updatedAtAfterPublish;
    }
    delete payload.publishAt;
    delete payload.updatedAtAfterPublish;
    for (const entry of payload.entries) {
      if (!entry || typeof entry !== "object") continue;
      const time = scheduledPublishTime(entry.publishAt);
      noteTime(time);
      if (time !== null && time <= now && typeof entry.contentAfterPublish === "string") {
        entry.content = entry.contentAfterPublish;
      }
      delete entry.publishAt;
      delete entry.contentAfterPublish;
    }
  } else {
    return null;
  }

  return {
    payload,
    gated,
    nextPublishAt: futureTimes.length ? new Date(Math.min(...futureTimes)).toISOString() : null
  };
}

async function serveScheduledJson(request, next, url) {
  // Fetch the asset without conditional headers so a cached pre-publish
  // copy can never answer 304 across the publish boundary.
  const assetResponse = await next(new Request(url.toString(), {
    method: "GET",
    headers: { "Accept": "application/json" }
  }));
  if (!assetResponse.ok) return assetResponse;
  let payload;
  try {
    payload = await assetResponse.json();
  } catch (_) {
    return new Response("scheduled data unavailable", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
  const result = gateScheduledJson(url.pathname, payload, Date.now());
  if (!result) {
    return new Response("scheduled data unavailable", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
  const headers = new Headers(assetResponse.headers);
  headers.delete("ETag");
  headers.delete("Content-Length");
  headers.set("Content-Type", "application/json; charset=utf-8");
  if (result.gated) {
    headers.set("Cache-Control", "no-store, max-age=0");
    headers.set("CDN-Cache-Control", "no-store");
    headers.set("Cloudflare-CDN-Cache-Control", "no-store");
  } else {
    headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  }
  if (result.nextPublishAt) headers.set("x-tenmei-next-publish-at", result.nextPublishAt);
  const body = request.method === "HEAD" ? null : JSON.stringify(result.payload);
  return new Response(body, { status: 200, headers });
}

export async function onRequest({ request, next }) {
  const url = new URL(request.url);

  if ((request.method === "GET" || request.method === "HEAD") && SCHEDULED_JSON_PATHS.has(url.pathname)) {
    return serveScheduledJson(request, next, url);
  }

  // Same-origin BFF: forward API requests to the Worker while preserving browser
  // Origin, Cookie, Authorization (legacy migration only), body, and Set-Cookie.
  if (url.pathname.startsWith("/api/")) {
    const upstreamUrl = new URL(request.url);
    upstreamUrl.protocol = "https:";
    upstreamUrl.hostname = "tenmei-mori-backend.nden14800.workers.dev";
    const upstreamRequest = new Request(upstreamUrl.toString(), request);
    const upstreamResponse = await fetch(upstreamRequest, { redirect: "manual" });
    const proxyHeaders = new Headers(upstreamResponse.headers);
    if (url.pathname.startsWith("/api/auth/")) {
      proxyHeaders.set("Cache-Control", "no-store, max-age=0");
      proxyHeaders.set("CDN-Cache-Control", "no-store");
    }
    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: proxyHeaders
    });
  }

  const accept = request.headers.get("Accept") || "";
  const isDocumentPath = !/\.[^/]+$/.test(url.pathname)
    && !url.pathname.startsWith("/.well-known/")
    && !url.pathname.startsWith("/status/");

  if (request.method === "GET" && isDocumentPath && accept.includes("text/markdown")) {
    const headers = new Headers({
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "no-store",
      "Vary": "Accept",
      "Link": LINK_HEADER
    });
    return new Response(SITE_OVERVIEW, { status: 200, headers });
  }

  const response = await next();
  const headers = new Headers(response.headers);
  if (url.pathname === "/" || url.pathname === "/index.html") headers.set("Link", LINK_HEADER);

  if (request.method === "GET" && (headers.get("Content-Type") || "").includes("text/html")) {
    const scriptHosts = "'self' https://www.googletagmanager.com https://www.clarity.ms https://scripts.clarity.ms https://challenges.cloudflare.com https://cdnjs.cloudflare.com https://unpkg.com https://cdn.jsdelivr.net";
    // Hash the exact HTML being served so a changed inline script cannot silently
    // disable page JavaScript, navigation, or primary actions through a stale CSP.
    const html = await response.text();
    // Scan comments and scripts left to right in one pass: a comment that mentions
    // "<script>" must not start a script match, and scripts inside comments are not executed.
    const inlineScripts = [...html.matchAll(/<!--[\s\S]*?-->|<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
      .filter((match) => match[0].toLowerCase().startsWith("<script") && !/\bsrc\s*=/.test(match[1]));
    const scriptHashes = await Promise.all(inlineScripts.map(async (match) => {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(match[2]));
      const base64 = btoa(String.fromCharCode(...new Uint8Array(digest)));
      return `'sha256-${base64}'`;
    }));
    const scriptElementSources = `${scriptHosts} ${scriptHashes.join(" ")}`;
    headers.set("Content-Security-Policy",
      `default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self' 'wasm-unsafe-eval' https://www.googletagmanager.com https://www.clarity.ms https://scripts.clarity.ms https://challenges.cloudflare.com https://cdnjs.cloudflare.com https://unpkg.com https://cdn.jsdelivr.net; script-src-elem ${scriptElementSources}; script-src-attr 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; img-src 'self' data: blob: https://developers.google.com/static/identity/images/g-logo.png https://c.clarity.ms https://upload.wikimedia.org https://*.tile.openstreetmap.org https://www.gstatic.com https://*.cdninstagram.com https://cdn.prod.website-files.com https://github.githubassets.com; media-src 'self' data:; connect-src 'self' https://tenmei-discord-bot.nden14800.workers.dev https://tenmei-mori-backend.nden14800.workers.dev https://*.google-analytics.com https://*.clarity.ms https://challenges.cloudflare.com https://cdn.jsdelivr.net; frame-src https://challenges.cloudflare.com; manifest-src 'self'; worker-src 'self' blob:; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`);
    return new HTMLRewriter()
      .on("body", {
        element(element) {
          element.append('<script src="/scripts/agent-discovery.js" defer></script>', { html: true });
        }
      })
      .transform(new Response(html, {
        status: response.status, statusText: response.statusText, headers
      }));
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
