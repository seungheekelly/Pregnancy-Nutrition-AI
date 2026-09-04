#!/usr/bin/env node
/**
 * Quote Expo iOS script-phase paths so `expo run:ios` works when the project
 * folder contains a space (e.g. "Cursor Projects" / "Pregnancy Nutrition AI").
 *
 * Upstream: https://github.com/expo/expo/issues/48705
 * SDK 57 still uses `bash -l -c`, which re-parses the command and splits on
 * the space. Run the script directly instead.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const patched = [];
const bs = String.fromCharCode(92);
const dq = '"';

function patchFile(relPath, transform) {
  const file = join(root, relPath);
  if (!existsSync(file)) return;
  const source = readFileSync(file, 'utf8');
  const next = transform(source);
  if (next === source) return;
  writeFileSync(file, next);
  patched.push(relPath);
}

patchFile('node_modules/expo-constants/scripts/get-app-config-ios.sh', (source) => {
  let next = source.replace(
    'PROJECT_DIR_BASENAME=$(basename $PROJECT_DIR)',
    'PROJECT_DIR_BASENAME=$(basename "$PROJECT_DIR")',
  );
  next = next.replace(
    'if [ "$BUNDLE_FORMAT" == "shallow" ]; then\n  RESOURCE_DEST="$DEST/$RESOURCE_BUNDLE_NAME"\nelif',
    'if [ "$BUNDLE_FORMAT" == "shallow" ]; then\n  RESOURCE_DEST="$DEST/$RESOURCE_BUNDLE_NAME"\n  mkdir -p "$RESOURCE_DEST"\nelif',
  );
  return next;
});

patchFile('node_modules/expo-constants/ios/EXConstants.podspec', (source) => {
  const directScript = `:script => "#{env_vars}${bs}${dq}$PODS_TARGET_SRCROOT/../scripts/get-app-config-ios.sh${bs}${dq}"`;
  const bashScripts = [
    `:script => "bash -l -c ${bs}${dq}#{env_vars}$PODS_TARGET_SRCROOT/../scripts/get-app-config-ios.sh${bs}${dq}"`,
    `:script => "bash -l -c ${bs}${dq}#{env_vars}${bs}${bs}${bs}${dq}$PODS_TARGET_SRCROOT/../scripts/get-app-config-ios.sh${bs}${bs}${bs}${dq}${bs}${dq}"`,
  ];
  let next = source;
  for (const from of bashScripts) {
    next = next.replace(from, directScript);
  }
  return next;
});

patchFile('ios/Pods/Pods.xcodeproj/project.pbxproj', (source) =>
  source.replace(
    /shellScript = "bash -l -c .*get-app-config-ios\.sh.*";/,
    `shellScript = "${bs}${dq}$PODS_TARGET_SRCROOT/../scripts/get-app-config-ios.sh${bs}${dq}";`,
  ),
);

patchFile('ios/Podfile', (source) => {
  if (source.includes('expo-ios-space-paths')) return source;
  const hook = `
# @generated begin expo-ios-space-paths - expo prebuild (do not modify)
    constants_script = File.expand_path('../node_modules/expo-constants/scripts/get-app-config-ios.sh', __dir__)
    installer.pods_project.targets.each do |target|
      target.build_phases.each do |phase|
        next unless phase.respond_to?(:name) && phase.name.to_s.include?('Generate app.config for prebuilt Constants.manifest')
        phase.shell_script = %Q{"#{constants_script}"}
      end
    end
# @generated end expo-ios-space-paths`;
  const anchor =
    '      :ccache_enabled => ccache_enabled?(podfile_properties),\n    )\n';
  if (!source.includes(anchor)) return source;
  return source.replace(anchor, `${anchor}${hook}\n`);
});

patchFile('ios/Nourish.xcodeproj/project.pbxproj', (source) => {
  const unquoted =
    '`' +
    bs +
    dq +
    '$NODE_BINARY' +
    bs +
    dq +
    ' --print ' +
    bs +
    dq +
    "require('path').dirname(require.resolve('react-native/package.json')) + '/scripts/react-native-xcode.sh'" +
    bs +
    dq +
    '`';
  const quoted = bs + dq + unquoted + bs + dq;
  if (source.includes(quoted)) return source;
  return source.replace(unquoted, quoted);
});

if (patched.length) {
  console.log(`[postinstall] quoted iOS script paths for folders with spaces:\n  ${patched.join('\n  ')}`);
}
