import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image, StyleSheet,
} from 'react-native';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const AuditionListHeader = ({ searchText, setSearchText, address, }) => {
  const [userType, setUserType] = useState('');
  const navigate = useNavigation();
  const theme = useContext(ThemeContext);
  const colorAnimation = useRef(new Animated.Value(0)).current;
  const fetchUserType = async () => {
    try {
      const usertype = await AsyncStorage.getItem('userType');
      if (usertype) {
        setUserType(usertype);
      } else {
        console.log('No usertype found in AsyncStorage');
      }
    } catch (error) {
      console.error('Error fetching usertype:', error);
    }
  };

  useEffect(() => {
    fetchUserType();
  }, []);

  useEffect(() => {
    const startAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(colorAnimation, {
            toValue: 1,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
          Animated.timing(colorAnimation, {
            toValue: 0,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
        ])
      ).start();
    };

    startAnimation();
  }, [colorAnimation]);
  const color = colorAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FF0000', '#07a4f5'],
  })

  return (
    <>
      <View style={styles.headerRow}>

        {/* Search Box */}
        <View
          style={[
            styles.searchWrapper,
            { backgroundColor: theme.backgroundColorSecondary },
          ]}
        >
          <MaterialIcons name="search" size={20} color="#0077c8" />

          <TextInput
            placeholder="Search for Jobs"
            placeholderTextColor="gray"
            onChangeText={setSearchText}
            value={searchText}
            style={styles.searchBarContainer}
            returnKeyType="search"
          />
        </View>

        {/* List Audition Button */}
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => {
            if (userType === "Industry User") {
              navigate.navigate("ListAudition");
            } else {
              Alert.alert(
                "Notice",
                "You need to update your industry profile before proceeding.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "OK",
                    onPress: () => navigate.navigate("IndustryUpdateOne"),
                  },
                ],
                { cancelable: true }
              );
            }
          }}
        >
          <View style={styles.textContainer}>
            <Animated.Text style={[styles.lineOne, { color }]}>
              List Audition
            </Animated.Text>

            <Animated.Text style={[styles.lineTwo, { color }]}>
              Jobs here!
            </Animated.Text>
          </View>

          <Feather name="edit" size={18} color="#07a4f5" />
        </TouchableOpacity>

      </View>

      {/* Location */}
      <View style={styles.locationRow}>
        <Image source={Images.PinLocation26} style={styles.locationIcon} />
        <Text style={styles.locationText} numberOfLines={2}>
          {address}
        </Text>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },

  searchWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginRight: 10,
  },

  searchBarContainer: {
    flex: 1,
    paddingVertical: 6,
    marginLeft: 6,
    color: "black",
  },

  floatingButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  textContainer: {
    flexDirection: "column",
    marginRight: 5,
  },

  lineOne: {
    color: "#e91e63",
    fontSize: 13,
    fontWeight: "500",
  },

  lineTwo: {
    color: "#e91e63",
    fontSize: 13,
    fontWeight: "500",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  locationIcon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
  },

  locationText: {
    fontSize: 10,
    marginLeft: 8,
    flex: 1,
  },
});

export default AuditionListHeader;
