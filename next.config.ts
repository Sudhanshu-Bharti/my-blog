import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "export",
  experimental: {
    viewTransition: true,
    // ppr: true,
    // reactCompiler: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "utfs.io",
        port: "",
        pathname: "/a/09ir0bgwfb/**",
      },
    ],
  },
}

export default nextConfig