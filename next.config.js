/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  webpack: (config, { isServer }) => {
    // @xenova/transformers imports onnxruntime-node (native .node binaries)
    // which webpack cannot bundle. We only need onnxruntime-web (browser).
    // Replace the Node.js backend with an empty module to prevent bundling.
    config.resolve = config.resolve || {};
    config.resolve.alias = config.resolve.alias || {};
    config.resolve.alias['onnxruntime-node'] = false;
    config.resolve.alias['sharp$'] = false;

    // Ignore .node binary files
    config.module = config.module || {};
    config.module.rules = config.module.rules || [];
    config.module.rules.push({
      test: /\.node$/,
      use: 'ignore-loader',
    });

    return config;
  },
};

module.exports = nextConfig;
