import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@egy-property/ui',
    '@egy-property/types',
    '@egy-property/schemas',
    '@egy-property/api-client',
    '@egy-property/config',
  ],
};

export default nextConfig;
