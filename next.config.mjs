/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // pdf-parse (pdfjs) sunucu tarafında dış paket olarak kalsın (bundle sorunlarını önler)
  experimental: { serverComponentsExternalPackages: ["pdf-parse"] },
  // Widget merchant sitelerine gömüleceği için görsel host'ları buraya eklenir.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.fal.media" },
      { protocol: "https", hostname: "**.fal.ai" },
    ],
  },
};

export default nextConfig;
