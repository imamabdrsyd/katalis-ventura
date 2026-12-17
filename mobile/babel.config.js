const path = require('path');

const webSrc = path.resolve(__dirname, '../src');

module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
    ],
    plugins: [
      [
        'module-resolver',
        {
          alias: {
            '@shared': './shared',
            '@': './src',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
    overrides: [
      // Web code reused through shared/ means the web app's src/ when it says '@/', not
      // mobile/src. Without this, any new import over there breaks the mobile build.
      {
        test: webSrc,
        plugins: [['module-resolver', { alias: { '@': webSrc } }]],
      },
    ],
  };
};
