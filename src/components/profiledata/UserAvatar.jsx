import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Images } from '../../constants/assetsImports';
const UserAvatar = ({ image, rating, showRating }) => {
  return (
    <View style={styles.container}>
      <Image
        source={image?.length > 0 ? { uri: image } : Images.profile3d}
        style={styles.image}
      />
      {/* {showRating && (
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingText}>
            {parseFloat(rating || 0).toFixed(1)}
          </Text>
          <Image
            source={Images.star}
            style={styles.star}
            resizeMode="cover"
          />
        </View>
      )} */}
    </View>
  );
};

export default UserAvatar;

const styles = StyleSheet.create({
  container: {
    width: 40,
    height: 40,
    // borderWidth: 2,
    // borderColor: "#00a2e8",
    borderRadius: 4,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 4,
  },
  ratingContainer: {
    position: "absolute",
    bottom: -4,
    left: 6,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#545454",
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '800',
    color: "white",
  },
  star: {
    width: 12,
    height: 12,
  },
});