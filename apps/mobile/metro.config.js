// Metro bundles the app. We let it read three shared folders from the repo:
// design tokens + illustrations, the seed test data, and the product pictures.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const repoRoot = path.resolve(__dirname, "../..");

config.watchFolders = [
  ...(config.watchFolders ?? []),
  path.join(repoRoot, "packages/ui"),
  path.join(repoRoot, "data/seed"),
  path.join(repoRoot, "frontend/public/products"),
];

module.exports = config;
