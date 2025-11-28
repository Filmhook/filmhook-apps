import { Platform, Image } from 'react-native';
// Stickers mapping
export const Stickers = {
  love: Platform.select({
    ios: require('../../android/app/src/main/assets/stickers/love.png'),
    android: __DEV__
      ? require('../../android/app/src/main/assets/stickers/love.png')
      : 'asset:/stickers/love.png',
  }),
  haha: Platform.select({
    ios: require('../../android/app/src/main/assets/stickers/haha.png'),
    android: __DEV__
      ? require('../../android/app/src/main/assets/stickers/haha.png')
      : 'asset:/stickers/haha.png',
  }),
  wow: Platform.select({
    ios: require('../../android/app/src/main/assets/stickers/wow.png'),
    android: __DEV__
      ? require('../../android/app/src/main/assets/stickers/wow.png')
      : 'asset:/stickers/wow.png',
  }),
  sad: Platform.select({
    ios: require('../../android/app/src/main/assets/stickers/sad.png'),
    android: __DEV__
      ? require('../../android/app/src/main/assets/stickers/sad.png')
      : 'asset:/stickers/sad.png',
  }),
  angry: Platform.select({
    ios: require('../../android/app/src/main/assets/stickers/angry.png'),
    android: __DEV__
      ? require('../../android/app/src/main/assets/stickers/angry.png')
      : 'asset:/stickers/angry.png',
  }),
};
