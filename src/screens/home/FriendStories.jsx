import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import privateAPI from '../../api/privateAPI';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useStoryStore } from '../../stores/useStoryStore';
import FastImage from '@d11/react-native-fast-image';
import { useFocusEffect } from '@react-navigation/native';
import { EventRegister } from 'react-native-event-listeners';
import { Images } from '../../../src/constants/assetsImports';
const FriendStories = () => {
  return (
    <>
      {userStory?.length !== 0 &&
        userStory?.map(item => (
          <View key={item.id} style={styles.friendStoryContainer}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('Status', {
                  allStories: userStory,
                  selectedIndex: userStory.findIndex(s => s.id === item.id),
                })
              }
            >
              <View style={styles.additionalImgContainer}>
                {item?.additionalImageUrl && (
                  <FastImage
                    source={{ uri: item?.additionalImageUrl }}
                    style={styles.additionalImg}
                  />
                )}
              </View>
              <View
                style={[
                  styles.profileImgContainer,
                  {
                    borderColor: item.isSeen ? 'gray' : 'blue',
                  },
                ]}
              >
                {item?.uploadProgress && item.uploadProgress > 0 ? (
                  <CircularProgressRing
                    progress={item.uploadProgress}
                    size={responsiveWidth(7)} // Match the size of the container
                    strokeWidth={2.5}
                    color="blue"
                  >
                    <Image
                      source={item?.profilePicUrl ? { uri: item.profilePicUrl } : Images.profile3d}
                      style={styles.profileImg}
                      resizeMode="cover"
                    />
                  </CircularProgressRing>
                ) : (
                  <Image
                    source={item?.profilePicUrl ? { uri: item.profilePicUrl } : Images.profile3d}
                    style={styles.profileImg}
                    resizeMode="cover"
                  />
                )}
              </View>

              <View style={styles.friendNameContainer}>
                <Text style={styles.friendName}>{formatName(item.name)}</Text>
              </View>
            </TouchableOpacity>
          </View>
        ))}
    </>
  );
};

const styles = StyleSheet.create({
  friendStoryContainer: {
    borderColor: 'lightgrey',
    borderRadius: 10,
    marginLeft: 5,
    position: 'relative',
    padding: responsiveWidth(0.5),
    right: responsiveWidth(7),
  },
  profileImg: {
    height: responsiveHeight(3),
    width: responsiveWidth(5.7),
    borderRadius: 50,
  },
  profileImgContainer: {
    position: 'absolute',
    top: responsiveHeight(10),
    left: 5,
    borderWidth: 3,
    borderColor: 'white',
    borderRadius: 50,
    height: responsiveHeight(3.5),
    width: responsiveWidth(7),
    justifyContent: 'center',
    alignItems: 'center',
  },

  friendNameContainer: {
    position: 'absolute',
    left: responsiveWidth(7),
    width: '70%',
    padding: 10,
    top: responsiveHeight(9),
  },
  friendName: {
    color: 'white',
    fontSize: responsiveFontSize(1.2),
    fontWeight: '900',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 5,
  },
  additionalImgContainer: {
    alignItems: 'center',
  },
  additionalImg: {
    height: responsiveHeight(14),
    width: responsiveWidth(22),
    borderRadius: 10,
    borderWidth: responsiveWidth(0.2),
    borderColor: 'gray',
  },
  roleContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 0,
    width: '70%',
    top: responsiveHeight(3),
    left: responsiveWidth(2),
  },
  roleText: {
    color: 'white',
    fontSize: responsiveFontSize(0.7),
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 5,
  },
});

export default FriendStories;
