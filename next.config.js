/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  serverExternalPackages: ['firebase-admin', '@google-cloud/firestore'],
  allowedDevOrigins: [
    'ais-dev-rzxzfy3xeapkgklcokd7hb-629085488403.asia-east1.run.app',
    'ais-pre-rzxzfy3xeapkgklcokd7hb-629085488403.asia-east1.run.app',
    'ais-mob-rzxzfy3xeapkgklcokd7hb-629085488403.asia-east1.run.app',
    '127.0.0.1',
    'localhost',
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
        pathname: '/**',
        search: '?v=4',
      },
    ],
  },
};

module.exports = nextConfig;