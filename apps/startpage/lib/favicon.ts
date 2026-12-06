export const FALLBACK_FAVICON = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="#cba6f7" stroke-width="2"><circle cx="16" cy="16" r="12"/><ellipse cx="16" cy="16" rx="5" ry="12"/><path d="M4 16h24"/></svg>')}`;

export type SitePreview = {
  ogImageUrl: string | null;
  faviconUrl: string | null;
};

const previewCache = new Map<string, Promise<SitePreview>>();

export function handleFaviconError({ currentTarget }: { currentTarget: HTMLImageElement }) {
  if (currentTarget.src !== FALLBACK_FAVICON) currentTarget.src = FALLBACK_FAVICON;
}

export const getRemoteFaviconUrl = (url: string, size = 32) => {
  try {
    const parsedUrl = new URL(url.startsWith("http") ? url : `https://${url}`);
    if (!parsedUrl.hostname) return FALLBACK_FAVICON;
    return `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(parsedUrl.origin)}&sz=${size}`;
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

  const request = fetch(
    `${(import.meta.env.VITE_WEB_URL || 'https://starboard.razeev.com').replace(/\/$/, '')}/api/preview?url=${encodeURIComponent(url)}`,
    {
      credentials: 'include',
      priority: 'low',
      headers: { Authorization: `Bearer ${token}` },
    },
  )
    .then(async (response) => {
      if (!response.ok) return { ogImageUrl: null, faviconUrl: null };
      const preview = await response.json() as { ogImageUrl?: unknown; faviconUrl?: unknown };
      return {
        ogImageUrl: typeof preview.ogImageUrl === 'string' ? preview.ogImageUrl : null,
        faviconUrl: typeof preview.faviconUrl === 'string' ? preview.faviconUrl : null,
      };
    })
    .catch(() => ({ ogImageUrl: null, faviconUrl: null }));

  previewCache.set(url, request);
  return request;
}
