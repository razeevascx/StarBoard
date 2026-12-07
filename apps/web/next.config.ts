/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    requestInsights: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
}

;

export default nextConfig;
