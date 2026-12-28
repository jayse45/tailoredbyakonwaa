/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 78, 80, 82, 85, 90],
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1440, 1920],
    imageSizes: [64, 96, 128, 256, 384, 512],
    minimumCacheTTL: 60 * 60 * 24 * 30
  },
  async redirects() {
    return [
      { source: '/v1', destination: '/', permanent: true },
      { source: '/v2', destination: '/gallery', permanent: true },
      { source: '/v3', destination: '/', permanent: true },
      { source: '/v4', destination: '/', permanent: true }
    ];
  }
};

export default nextConfig;
