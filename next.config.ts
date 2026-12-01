import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Export static HTML so the prototype can be hosted on a free static host.
  output: 'export',
  trailingSlash: true,
};

export default nextConfig;
