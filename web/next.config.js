/** @type {import('next').NextConfig} */
const nextConfig = {
  // Proxy API requests to Go backend in development
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8080/api/:path*',
      },
    ]
  },
}

module.exports = nextConfig
