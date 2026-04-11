import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import UserAvatar from './UserAvatar';
import UserInfo from './UserInfo';

const getAvatarColor = (name = '') => {
  const colors = ['#eae4e4', '#e91e63', '#9c27b0', '#673ab7', '#6674c5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffc107', '#ff9800', '#ff5722'];
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);
  const darken = (val) => Math.max(0, val - 80);
  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};


const UserHeader = ({
  item = {},
  usertype,
  onPress,
  showProfession = true,
  showAddress = true,
  isAddressLoading = false,
}) => {
  const isValidImage =
    item?.userProfilePic &&
    item?.userProfilePic.trim() !== '' &&
    item?.userProfilePic !== 'null';

  const bgColor = getAvatarColor(item?.userName || '');

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onPress}>
        <View style={styles.avatarWrapper}>
          {isValidImage ? (
            <UserAvatar image={item?.userProfilePic} />
          ) : (
            <View style={[styles.initialAvatar, { backgroundColor: bgColor }]}>
              <Text style={[styles.initialText, { color: getTextColor(bgColor) }]}>
                {item?.userName?.trim()?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      <UserInfo
        name={item?.userName}
        professions={
          item?.userType === 'Industry User'
            ? item?.userType
            : item?.professionNames
        }
        address={showAddress ? item?.address : undefined}
        isAddressLoading={showAddress && isAddressLoading}
        onPress={onPress}
        rating={item?.adminReview}
        showRating={usertype === 'Industry User'}
      />
    </View>
  );
};

export default UserHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    width: "60%",
  },

  avatarWrapper: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },

  initialAvatar: {
    width: '100%',
    height: '100%',
    // borderRadius:5,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initialText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
