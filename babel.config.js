module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./'],
        alias: {
          '@': './src',
          '@Assets': './assets',
          '@Components': './src/components',
          '@Hooks': './src/hooks',
          '@Interface': './src/interface',
          '@Localization': './src/localization',
          '@Navigation': './src/navigation',
          '@Screens': './src/screens',
          '@Service': './src/service',
          '@Store': './src/store',
          '@Utils': './src/utils',
        },
      },
    ],
    'react-native-reanimated/plugin',
  ],
};
