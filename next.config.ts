import type { NextConfig } from 'next'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const nextConfig: NextConfig = {
  // Wagtail rich text embeds images as relative /media/... URLs; serve them from the backend.
  async rewrites() {
    return [{ source: '/media/:path*', destination: `${API_URL}/media/:path*` }]
  },
  typescript: {
    ignoreBuildErrors: true, // dev only
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'anvayahealthcare.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
}

export default nextConfig