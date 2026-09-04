const { withPodfile } = require('expo/config-plugins');
const { mergeContents } = require('@expo/config-plugins/build/utils/generateCode');

/** Bake an absolute quoted path after every `pod install`. `$PODS_TARGET_SRCROOT` still word-splits. */
const POST_INSTALL_HOOK = `
    constants_script = File.expand_path('../node_modules/expo-constants/scripts/get-app-config-ios.sh', __dir__)
    installer.pods_project.targets.each do |target|
      target.build_phases.each do |phase|
        next unless phase.respond_to?(:name) && phase.name.to_s.include?('Generate app.config for prebuilt Constants.manifest')
        phase.shell_script = %Q{"#{constants_script}"}
      end
    end
`;

/**
 * Expo SDK 57 still ships unquoted iOS script phases (https://github.com/expo/expo/issues/48705).
 * `pod install` regenerates Pods.xcodeproj from the podspec, which uses `bash -l -c` and splits
 * on the space in "Cursor Projects". Write the real script path after CocoaPods finishes.
 */
function withIosSpacePaths(config) {
  return withPodfile(config, (cfg) => {
    const merged = mergeContents({
      src: cfg.modResults.contents,
      newSrc: POST_INSTALL_HOOK,
      tag: 'expo-ios-space-paths',
      anchor: /:ccache_enabled => ccache_enabled\?\(podfile_properties\),/,
      offset: 2,
      comment: '#',
    });
    if (!merged.didMerge) {
      throw new Error(
        'with-ios-space-paths: could not find the Podfile post_install anchor. Expo may have changed the Podfile template.',
      );
    }
    cfg.modResults.contents = merged.contents;
    return cfg;
  });
}

module.exports = withIosSpacePaths;
