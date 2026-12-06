import { useContext, useEffect, useState } from 'react';
import { FALLBACK_FAVICON, getFaviconUrl, getRemoteFaviconUrl, getSitePreview } from '../lib/favicon';
import { PreviewAccessContext } from '../lib/preview-access';

type FaviconProps = Readonly<{
  url: string;
  alt?: string;
  className?: string;
}>;

export default function Favicon({ url, alt = '', className }: FaviconProps) {
  const [src, setSrc] = useState(() => getFaviconUrl(url));
  const { enabled: canUseServerPreview, getToken } = useContext(PreviewAccessContext);

  useEffect(() => {
    let active = true;
    setSrc(getFaviconUrl(url));
    if (!canUseServerPreview) return () => { active = false; };
    void (async () => {
      const token = await getToken?.();
      if (!active || !token) return;
      const { ogImageUrl, faviconUrl } = await getSitePreview(url, token);
      if (!active) return;
      if (ogImageUrl) setSrc(ogImageUrl);
      else if (faviconUrl) setSrc(faviconUrl);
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
      referrerPolicy="no-referrer"
      onError={() => setSrc((current) => {
        const remoteFavicon = getRemoteFaviconUrl(url);
        if (current === FALLBACK_FAVICON) return current;
        if (current !== remoteFavicon) return remoteFavicon;
        return FALLBACK_FAVICON;
      })}
    />
  );
}
