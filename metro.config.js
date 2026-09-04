const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

function decodeUnstableAssetPath(url) {
  const marker = 'unstable_path=';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  const start = idx + marker.length;
  const end = url.indexOf('&', start);
  const encoded = end === -1 ? url.slice(start) : url.slice(start, end);

  let decoded = encoded;
  for (let i = 0; i < 3; i++) {
    if (!decoded.includes('%')) break;
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      break;
    }
  }

  return url.slice(0, start) + decoded + (end === -1 ? '' : url.slice(end));
}

const expoRewrite = config.server.rewriteRequestUrl;
config.server.rewriteRequestUrl = (url) => decodeUnstableAssetPath(expoRewrite(url));

/** Native build trees are huge; watching them exhausts macOS file limits and kills HMR. */
const extraBlockList = [
  /\/ios\/Pods\//,
  /\/ios\/build\//,
  /\/android\/build\//,
  /\/android\/app\/build\//,
  /\/android\/\.gradle\//,
];
const existingBlockList = config.resolver.blockList;
config.resolver.blockList = existingBlockList
  ? [existingBlockList, ...extraBlockList].flat()
  : extraBlockList;

module.exports = config;
