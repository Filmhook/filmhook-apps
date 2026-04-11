import RNFS from 'react-native-fs';

export const downloadImage = async (url) => {
  try {
    if (!url) return null;

    const filePath = `${RNFS.CachesDirectoryPath}/caller_${Date.now()}.jpg`;

    const result = await RNFS.downloadFile({
      fromUrl: url,
      toFile: filePath,
    }).promise;

    if (result.statusCode === 200) {
      return `file://${filePath}`;
    }

    return null;
  } catch (e) {
    console.log('❌ Image download failed', e);
    return null;
  }
};