import React, { useState, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import FastImage from '@d11/react-native-fast-image';
import Modal from 'react-native-modal';
import Profilephoto from '../screens/settings/ProfilePhoto';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import { ThemeContext } from '../theme/ThemeProvider';

const { width, height } = Dimensions.get('window');

const PlusIcon = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext); // Access theme colors

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.iconWrapper, { backgroundColor: 'white' }]}
        onPress={() => setModalVisible(true)}
      >
        <FeatherIcon name="plus" size={30} color={'#3f48cc'} />
      </TouchableOpacity>

      <Modal
        isVisible={modalVisible}
        animationIn="slideInRight"
        animationOut="slideOutRight"
        onBackdropPress={() => setModalVisible(false)}
        onBackButtonPress={() => setModalVisible(false)}
        style={styles.modal}
      >
        <View style={[styles.modalContainer, { backgroundColor }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => setModalVisible(false)}>
            <FeatherIcon name="chevron-left" color={color} size={30} />
            <Text style={{ fontSize: 20, color: color, fontWeight: 'bold', marginRight: 5 }}>
              Menu
            </Text>
          </TouchableOpacity>

          <View style={[styles.modalView, { backgroundColor }]}>
            <ScrollView contentContainerStyle={styles.scrollViewContainer}>
              {[
                <Profilephoto />,
                'Pinned Profiles',
                'Blocked Profiles',
                'Booking List',
                'Near to Me',
                'Settings',
                'Help & Support',
                'Terms of Policies',
                'Logout',
              ].map((screen, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.button,
                    index === 0 && styles.profileButton,
                    { backgroundColor },
                    { borderColor: color },
                  ]}
                  onPress={() => {
                    setModalVisible(false);
                    navigation.navigate(screen);
                    console.log(screen, index);
                  }}
                >
                  {index === 0 ? (
                    <Profilephoto />
                  ) : (
                    <Text style={[styles.text, { color: color }]}>{screen}</Text> // Dynamic text color
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    margin: 0, // Full screen
    justifyContent: 'flex-end', // Align at the bottom
  },
  modalContainer: {
    flex: 1,
    width: width,
    alignItems: 'flex-end',
  },
  backButton: {
    position: 'absolute',
    top: 27,
    left: 5,
    zIndex: 1,
    flexDirection: 'row', // Align items in a row
    alignItems: 'center', // Vertically align items
  },
  modalView: {
    padding: 10,
    backgroundColor: 'transparent',
    width: width * 0.8,
  },
  scrollViewContainer: {
    paddingBottom: responsiveHeight(2), // Add padding at the bottom of the ScrollView
  },
  button: {
    marginVertical: height * 0.006,
    paddingVertical: height * 0.02,
    paddingHorizontal: width * 0.1,
    backgroundColor: 'black',
    borderRadius: 16, // Keep this for rounded corners
    borderWidth: 1, // Increased border width for visibility
    borderColor: 'white', // Ensure the border color contrasts with background
    width: responsiveWidth(70), // Decrease width
  },
  text: {
    color: 'black',
    fontSize: responsiveFontSize(2.5),
    textAlign: 'center',
  },
  iconWrapper: {
    width: responsiveWidth(9),
    height: responsiveWidth(9),
    borderRadius: responsiveWidth(9),
    elevation: 10,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    height: '100%',
    width: '100%',
  },
  profileButton: {
    width: responsiveWidth(60), // Decrease width
    height: responsiveHeight(32), // Adjust height
    backgroundColor: 'black', // Change background color
    alignSelf: 'center', // Center align
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 15, // Adjust rounding
    right: responsiveWidth(2.5),
  },
});

export default PlusIcon;
