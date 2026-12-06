import { useContext, useEffect, useState } from 'react';
import { FALLBACK_FAVICON, getBrowserCachedImageUrl, getFaviconUrl, getRemoteFaviconUrl, getSitePreview } from '../lib/favicon';
import { PreviewAccessContext } from '../lib/preview-access';

type FaviconProps = Readonly<{
  url: string;
  alt?: string;
  className?: string;
  preview?: boolean;
}>;

export default function Favicon({ url, alt = '', className, preview = false }: FaviconProps) {
  const [src, setSrc] = useState(() => getFaviconUrl(url));
  const [isOgImage, setIsOgImage] = useState(false);
  const { enabled: canUseServerPreview, getToken } = useContext(PreviewAccessContext);

  useEffect(() => {
    let active = true;
    let previewSelected = false;
    const fallbackUrl = getFaviconUrl(url);
    setSrc(fallbackUrl);
    setIsOgImage(false);
    void getBrowserCachedImageUrl(fallbackUrl).then((cachedUrl) => {
      if (active && !previewSelected) setSrc(cachedUrl);
    });
    if (!canUseServerPreview) return () => { active = false; };
    void (async () => {
      const token = await getToken?.();
      if (!active || !token) return;
      const { ogImageUrl, faviconUrl } = await getSitePreview(url, token);
      if (!active) return;
      if (ogImageUrl) {
        previewSelected = true;
        setIsOgImage(true);
        setSrc(await getBrowserCachedImageUrl(ogImageUrl, url, token));
      } else if (faviconUrl) {
        previewSelected = true;
        setSrc(await getBrowserCachedImageUrl(faviconUrl, url, token));
      }
    })();
    return () => {
      active = false;
    };
  }, [canUseServerPreview, getToken, url]);

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={isOgImage
        ? { objectFit: 'cover', padding: 0 }
        : preview
          ? { width: '58%', height: '58%', objectFit: 'contain', padding: 0 }
          : undefined}
      referrerPolicy="no-referrer"
      onError={() => {
        setIsOgImage(false);
        setSrc((current) => {
        const remoteFavicon = getRemoteFaviconUrl(url);
        if (current === FALLBACK_FAVICON) return current;
        if (current !== remoteFavicon) return remoteFavicon;
        return FALLBACK_FAVICON;
        });
      }}
    />
  );
}
