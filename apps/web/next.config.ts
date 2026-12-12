import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: [
    '@egy-property/ui',
    '@egy-property/types',
    '@egy-property/schemas',
    '@egy-property/api-client',
    '@egy-property/config',
  ],
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.egyproperty.eg',
      },
    ],
  },
};

export default nextConfig;
