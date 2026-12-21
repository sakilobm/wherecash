const { withAppBuildGradle, withGradleProperties } = require('@expo/config-plugins');

/**
 * Expo config plugin to ensure R8 DEX code shrinking, optimization, and obfuscation
 * are enabled for Android release builds (satisfying Google Play's >=25% DEX optimization threshold).
 */
module.exports = function withAndroidR8Optimization(config) {
  config = withGradleProperties(config, (config) => {
    const props = config.modResults;
    const setProp = (key, value) => {
      const existing = props.find((p) => p.type === 'property' && p.key === key);
      if (existing) {
        existing.value = value;
      } else {
        props.push({ type: 'property', key, value });
      }
    };

    setProp('android.enableMinifyInReleaseBuilds', 'true');
    setProp('android.enableShrinkResourcesInReleaseBuilds', 'true');
    return config;
  });

  config = withAppBuildGradle(config, (config) => {
    if (config.modResults.language === 'groovy') {
      config.modResults.contents = config.modResults.contents.replace(
        /getDefaultProguardFile\(["']proguard-android\.txt["']\)/g,
        'getDefaultProguardFile("proguard-android-optimize.txt")'
      );
    }
    return config;
  });

  return config;
};

