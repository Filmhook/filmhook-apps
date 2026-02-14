import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Alert, Image, StyleSheet } from 'react-native';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const AuditionListHeader = ({ searchText, setSearchText, address, color }) => {
  const [userType, setUserType] = useState('');
  const navigate = useNavigation();
  const theme = useContext(ThemeContext);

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

  return (
    <>
      <View style={styles.headerRow}>
        <View style={styles.searchWrapper}>
          <TextInput
            placeholder="Search for Jobs"
            placeholderTextColor="gray"
            onChangeText={setSearchText}
            value={searchText}
            style={styles.searchBarContainer}
            returnKeyType="search"
          />
          {/* <View style={styles.filterIconWrapper} themed={false}>
            <Image source={Images.filter_tickmark} style={styles.filterIcon} />
          </View> */}
        </View>
        <TouchableOpacity
          style={[styles.auditionListBox, { backgroundColor: theme.backgroundColorSecondary }]}
          onPress={() => {
            if (userType === 'Industry User') {
              navigate.navigate('ListAudition');
            } else {
              Alert.alert(
                'Notice',
                'You need to update your industry profile before proceeding.',
                [
                  {
                    text: 'Cancel',
                    style: 'cancel',
                  },
                  {
                    text: 'OK',
                    onPress: () => navigate.navigate('IndustryUpdateOne'),
                  },
                ],
                { cancelable: true },
              );
            }
          }}
        >
          <View style={[styles.auditionListIconWrapper, { backgroundColor: theme.backgroundColorSecondary }]}>
            <Image source={Images.write_icon_148501_removebg} style={styles.auditionListIcon} />
          </View>
          <Text style={styles.auditionListText}>List the Auditions,Production Jobs here!</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.locationRow}>
        <Image source={Images.pin_location_icon} style={styles.locationIcon} />
        <Text style={[styles.locationText]} numberOfLines={2}>{address}</Text>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 2,
  },
  searchWrapper: { width: '60%', position: 'relative' },
  searchBarContainer: {
    borderRadius: responsiveWidth(2),
    width: '100%',
    textAlign: 'left',
    backgroundColor: 'lightgray',
    color: 'black',
    fontWeight: '400',
    padding: 8,
  },
  // filterIconWrapper: {
  //   width: 30,
  //   height: 30,
  //   position: 'absolute',
  //   right: 4,
  //   top: 6,
  // },
  // filterIcon: { width: '100%', height: '100%' },
  auditionListBox: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '40%',
    borderRadius: 6,
  },
  auditionListIconWrapper: {
    width: 40, height: 40, borderRadius: 6,
  },
  auditionListIcon: { width: '100%', height: '100%' },
  auditionListText: {
    width: '60%',
    color: 'red',
    fontSize: 10,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  locationIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  locationText: {
    fontSize: 10,
    fontWeight: '400',
    flexWrap: 'wrap',
    textAlign: 'left',
    width: "90%"
  },
});

export default AuditionListHeader;
