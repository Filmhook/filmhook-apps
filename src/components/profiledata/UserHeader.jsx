import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import UserAvatar from './UserAvatar';
import UserInfo from './UserInfo';

const UserHeader = ({
  item,
  usertype,
  onPress,
  showProfession = true,
  showAddress = true,
  isAddressLoading = false,   // ✅ new prop
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onPress}>
        <UserAvatar
          image={item?.userProfilePic}
        />
      </TouchableOpacity>

      <UserInfo
        name={item?.userName}
        professions={
          showProfession
            ? item?.professionNames
            : item?.userType
        }
        address={showAddress ? item?.address : undefined}
        isAddressLoading={showAddress && isAddressLoading}  // ✅ pass down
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
});
