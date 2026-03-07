import { useContext } from 'react';
import { Image, Pressable, StyleSheet } from 'react-native';
import { Text, View } from '../components/themed';
import { Images } from '../constants/assetsImports';
import globals from '../styles/globalStyles';
import { ThemeContext } from '../theme/ThemeProvider';

const RNCard = ({ data, imageSource, secondaryText, onPress }) => {
  const theme = useContext(ThemeContext);

  return (
    <Pressable style={[styles.card, { backgroundColor: theme.backgroundColorSecondary }]} onPress={onPress}>
      <View style={styles.view} themed={false}>
        <View style={styles.iconStyle}>
          <Image
            source={imageSource ? { uri: imageSource } : Images.profile3d}
            style={globals.width_height_full}
          />
        </View>
        <View themed={false}>
          <Text style={styles.text} >{data}</Text>
        </View>
      </View>
      <Text style={[styles.secondaryText]}>{secondaryText}</Text>
    </Pressable>
  );
};

export default RNCard;

const styles = StyleSheet.create({
  view: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  iconStyle: {
    width: 50,
    height: 50,
    borderRadius: 99,
    padding: 10,
  },
  card: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginVertical: 8,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,

    elevation: 5,
  },
  text: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  secondaryText: {
    fontSize: 16,
    fontWeight: '700',
    height: 40,
    width: 40,
    borderRadius: 20,
    textAlign: 'center',
    lineHeight: 40,
    marginLeft: 10,
    marginTop: 5,
  },
});
