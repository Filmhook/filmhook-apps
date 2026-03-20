import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import UserAvatar from './UserAvatar';
import UserInfo from './UserInfo';

const UserHeader = ({ item, usertype, onPress, showProfession = true }) => {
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
        address={item?.address}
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