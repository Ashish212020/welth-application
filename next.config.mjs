/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'randomuser.me',
        port: '',
        pathname: '/api/portraits/**',
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb', // Increase the limit to 5 megabytes
    },
  },
};

export default nextConfig;
