/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Native module: load it from node_modules at runtime instead of bundling it.
    serverComponentsExternalPackages: ["@node-rs/argon2"],
  },
};
module.exports = nextConfig;
