// Metro bundles the app. We let it read one shared folder from the repo: design tokens and drawings.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const repoRoot = path.resolve(__dirname, "../..");

config.watchFolders = [...(config.watchFolders ?? []), path.join(repoRoot, "packages/ui")];

// Files from that shared folder must find packages in the app's node_modules.
config.resolver.nodeModulesPaths = [path.join(__dirname, "node_modules"), ...(config.resolver.nodeModulesPaths ?? [])];

module.exports = config;
