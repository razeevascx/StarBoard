export const FALLBACK_FAVICON = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="#cba6f7" stroke-width="2"><circle cx="16" cy="16" r="12"/><ellipse cx="16" cy="16" rx="5" ry="12"/><path d="M4 16h24"/></svg>')}`;

export type SitePreview = {
  ogImageUrl: string | null;
  faviconUrl: string | null;
};

const previewCache = new Map<string, Promise<SitePreview>>();
const PREVIEW_CACHE_NAME = 'starboard-preview-v1';
const IMAGE_CACHE_NAME = 'starboard-images-v1';
const PREVIEW_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;

export function handleFaviconError({ currentTarget }: { currentTarget: HTMLImageElement }) {
  if (currentTarget.src !== FALLBACK_FAVICON) currentTarget.src = FALLBACK_FAVICON;
}

export const getRemoteFaviconUrl = (url: string, _size = 32) => {
  try {
    const parsedUrl = new URL(url.startsWith("http") ? url : `https://${url}`);
    if (!parsedUrl.hostname) return FALLBACK_FAVICON;
    return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(parsedUrl.hostname)}.ico`;
  } catch {
    return FALLBACK_FAVICON;
  }
};

export const getFaviconUrl = (url: string, size = 32) => {
  return getRemoteFaviconUrl(url, size);
};

export const getBestFaviconUrl = (url: string, size = 128) => getFaviconUrl(url, size);

export function getSitePreview(url: string, token: string) {
  const cached = previewCache.get(url);
  if (cached) return cached;

  const endpoint = `${(import.meta.env.VITE_WEB_URL || 'https://starboard.razeev.com').replace(/\/$/, '')}/api/preview?url=${encodeURIComponent(url)}`;
  const request = (async () => {
    const cacheKey = `${endpoint}&cache=browser`;
    try {
      const browserCache = await caches.open(PREVIEW_CACHE_NAME);
      const cachedResponse = await browserCache.match(cacheKey);
      if (cachedResponse) {
        const cached = await cachedResponse.json() as { cachedAt?: unknown; preview?: SitePreview };
        if (
          typeof cached.cachedAt === 'number' &&
          Date.now() - cached.cachedAt < PREVIEW_CACHE_TTL &&
          cached.preview &&
          (typeof cached.preview.ogImageUrl === 'string' || cached.preview.ogImageUrl === null) &&
          (typeof cached.preview.faviconUrl === 'string' || cached.preview.faviconUrl === null)
        ) {
          return cached.preview;
        }
        await browserCache.delete(cacheKey);
      }
    } catch {
      // Cache Storage is optional; fall back to the network below.
    }

    const response = await fetch(endpoint, {
      credentials: 'include',
      priority: 'low',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return { ogImageUrl: null, faviconUrl: null };
    const payload = await response.json() as { ogImageUrl?: unknown; faviconUrl?: unknown };
    const preview = {
      ogImageUrl: typeof payload.ogImageUrl === 'string' ? payload.ogImageUrl : null,
      faviconUrl: typeof payload.faviconUrl === 'string' ? payload.faviconUrl : null,
    };

    try {
      const browserCache = await caches.open(PREVIEW_CACHE_NAME);
      await browserCache.put(
        cacheKey,
        new Response(JSON.stringify({ cachedAt: Date.now(), preview }), {
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    } catch {
      // Cache Storage is optional; the in-memory result is still usable.
    }
    return preview;
  })()
    .catch(() => ({ ogImageUrl: null, faviconUrl: null }));

  previewCache.set(url, request);
  return request;
}

export async function getBrowserCachedImageUrl(url: string, pageUrl?: string, token?: string) {
  if (!url.startsWith('http')) return url;

  try {
    const browserCache = await caches.open(IMAGE_CACHE_NAME);
    const proxyEndpoint = pageUrl
      ? `${(import.meta.env.VITE_WEB_URL || 'https://starboard.razeev.com').replace(/\/$/, '')}/api/preview/image?url=${encodeURIComponent(pageUrl)}`
      : url;
    const cachedResponse = await browserCache.match(proxyEndpoint) ?? await browserCache.match(url);
    if (cachedResponse) {
      const cachedAt = Number(cachedResponse.headers.get('x-starboard-cached-at'));
      if (Number.isFinite(cachedAt) && Date.now() - cachedAt < PREVIEW_CACHE_TTL) {
        return URL.createObjectURL(await cachedResponse.blob());
      }
      await browserCache.delete(proxyEndpoint);
      await browserCache.delete(url);
    }

    if (pageUrl && token) {
      const response = await fetch(proxyEndpoint, {
        credentials: 'include',
        priority: 'low',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const blob = await response.blob();
        await browserCache.put(proxyEndpoint, new Response(blob, {
          headers: {
            'Content-Type': blob.type || 'application/octet-stream',
            'x-starboard-cached-at': String(Date.now()),
          },
        }));
        return URL.createObjectURL(blob);
      }
    }
  } catch {
    // Third-party image hosts may allow <img> but reject extension fetches.
  }
  return url;
}
