import React, { useState, useContext, useMemo } from "react";
import {
  View,
  FlatList,
  Image,
  StyleSheet,
  ScrollView
} from "react-native";
import Modal from "react-native-modal";
import { Feather } from '@react-native-vector-icons/feather';
import { responsiveWidth } from "react-native-responsive-dimensions";
import { useNavigation } from "@react-navigation/native";
import Profilephoto from "../../screens/settings/ProfilePhoto";
import { ThemeContext } from "../../theme/ThemeProvider";
import { Images } from "../../constants/assetsImports";
import { Text, TouchableOpacity } from "../../components/themed";



const PlusIcon = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);

  const menuItems = useMemo(
    () => [
      { id: "pinned", title: "Pinned Profiles", icon: Images.pin },
      { id: "blocked", title: "Blocked Profiles", icon: Images.blockNew },
      { id: "booking", title: "Booking List", icon: Images.BookingNew },
      { id: "near", title: "Near to Me", icon: Images.pin_location_icon },
      { id: "settings", title: "Settings", icon: Images.setting_new },
      { id: "help", title: "Help & Support", icon: Images.handshake },
      { id: "terms", title: "Terms of Policies", icon: Images.LivingPlaceNew },
      { id: "logout", title: "Logout", icon: Images.pin },
    ],
    []
  );

  // const handlePress = (item) => {
  //   setModalVisible(false);
  //   navigation.navigate(item.title);
  // };

  // const renderItem = ({ item, index }) => {
  //   const isProfile = item.isProfile;

  //   return (
  //     <>
  //       <TouchableOpacity
  //         style={[
  //           styles.button,
  //           isProfile && styles.profileButton,
  //           { backgroundColor },
  //         ]}
  //         onPress={() => handlePress(item)}
  //       >
  //         <View style={styles.menuItemContent}>
  //           <Image source={item.icon} style={styles.iconImg} />
  //           <Text style={styles.text}>{item.title}</Text>
  //           <Feather name="chevron-right" size={22} color={color} />
  //         </View>

  //       </TouchableOpacity>
  //     </>
  //   );
  // };

  return (
    <View style={styles.container}>
      {/* Floating Button */}
      <TouchableOpacity
        style={styles.iconWrapper}
        onPress={() => setModalVisible(true)}
      >
        <Feather name="plus" size={30} color="#3f48cc" />
      </TouchableOpacity>

      {/* Modal Sidebar */}
      <Modal
        isVisible={modalVisible}
        animationIn="slideInRight"
        animationOut="slideOutRight"
        animationInTiming={250}
        easing='ease-in-sine'
        onBackdropPress={() => setModalVisible(false)}
        onBackButtonPress={() => setModalVisible(false)}
        style={styles.modal}
      >
        <View style={[styles.modalContainer, { backgroundColor }]}>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setModalVisible(false)}
          >
            <Feather name="arrow-left-circle" color={color} size={30} />
          </TouchableOpacity>


          <View style={styles.mainContainer}>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.profileContainer}
            >
              <Profilephoto />

              <FlatList
                data={menuItems}
                keyExtractor={(item) => item.id}
                scrollEnabled={true}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[styles.menuButton, { backgroundColor }]}
                    onPress={() => {
                      setModalVisible(false);
                      navigation.navigate(item.title);
                    }}
                  >
                    <View style={styles.menuInner}>
                      <Image style={styles.menuIcon} source={item.icon} />
                      <Text style={[styles.menuText]}>{item.title}</Text>
                      <Feather
                        name="chevron-right"
                        size={22}
                        color={color}
                        style={styles.arrowRight}
                      />
                    </View>
                  </TouchableOpacity>
                )}
              />

            </ScrollView>
          </View>
        </View >
      </Modal >

    </View >
  );
};

export default PlusIcon;

/* ----------------------- Styles ----------------------- */
const styles = StyleSheet.create({

  modal: {
    margin: 0,
    height: '100%',
    width: '100%'
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainContainer: {
    alignContent: 'center',
    justifyContent: 'center'
  },
  profileContainer: {
    alignItems: 'center',
    paddingBottom: 10
  },
  iconWrapper:
  {
    width: responsiveWidth(9),
    height: responsiveWidth(9),
    borderRadius: responsiveWidth(9),
    elevation: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },

  modalContainer: {
    paddingTop: 30,
    flex: 1,
  },

  backButton: {
    position: "absolute",
    top: 25,
    left: 15,
    zIndex: 10,
  },

  listContent: {
    marginTop: 100,
    paddingHorizontal: 20,
  },

  menuButton: {
    width: "100%",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 5,
    marginBottom: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },

  menuInner: {
    flexDirection: "row",
    alignItems: "center",
    width: '100%',
  },

  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    resizeMode: "contain",
    marginRight: 14,
  },

  menuText: {
    fontSize: 20,
    fontWeight: "600",
    flexShrink: 1,
  },
  arrowRight: {
    marginLeft: 'auto'
  },

  // profileButton: {
  //   width: 150,
  //   height: 150,
  //   borderRadius: 100,
  //   alignSelf: "center",
  //   alignItems: "center",
  //   justifyContent: "center",
  //   marginBottom: 20,
  // },
});
