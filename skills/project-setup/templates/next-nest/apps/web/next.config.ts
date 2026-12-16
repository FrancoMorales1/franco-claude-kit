// El orden importa: primero se cargan las variables del .env de la raíz y después se validan.
import './load-root-env';
import './src/env';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: ['@repo/shared'],
};

export default nextConfig;
