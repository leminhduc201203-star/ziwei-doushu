/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['lunar-javascript'],
  // Các trang cũ đã bỏ: đưa về trang kiến thức.
  redirects: async () => [
    { source: '/library/:path*', destination: '/knowledge', permanent: false },
    { source: '/knowledge/:star/:topic', destination: '/knowledge', permanent: false },
    { source: '/preview', destination: '/', permanent: false },
  ],
};

module.exports = nextConfig;
