/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["bcrypt", "mongodb"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
