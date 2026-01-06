import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Images } from '../constants/assetsImports';
import globals from '../styles/globalStyles';

const RNCard = ({ data, imageSource, secondaryText, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.view}>
        <View style={styles.iconStyle}>
          <Image
            source={imageSource ? { uri: imageSource } : Images.profile3d}
            style={globals.width_height_full}
          />
        </View>
        <View>
          <Text style={styles.text}>{data}</Text>
        </View>
      </View>
      <Text style={styles.secondaryText}>{secondaryText}</Text>
    </TouchableOpacity>
  );
};

export default RNCard;

const styles = StyleSheet.create({
    view: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  iconStyle: {
    width: 50,
    height: 50,
    backgroundColor: '#f7f7f7',
    borderRadius: 99,
    padding: 10,
  },
  card: {
    backgroundColor: '#fff',
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginVertical: 5,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,

    elevation: 3,
    borderColor: '#000',
    borderWidth: 3,
  },
  text: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    textTransform: 'uppercase',
  },
  secondaryText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    backgroundColor: 'red',
    height: 40,
    width: 40,
    borderRadius: 20,
    textAlign: 'center',
    lineHeight: 40,
    marginLeft: 10,
    marginTop: 5,
  },
});
