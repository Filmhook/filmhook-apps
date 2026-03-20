import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from "@react-navigation/native";
import React, { useContext, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  View
} from "react-native";
import Modal from "react-native-modal";
import { responsiveWidth } from "react-native-responsive-dimensions";
import { Text, TouchableOpacity } from "../../components/themed";
import { Images } from "../../constants/assetsImports";
import Profilephoto from "../../screens/settings/ProfilePhoto";
import { ThemeContext } from "../../theme/ThemeProvider";
const PlusIcon = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation();
  const { backgroundColor, color, backgroundColorSecondary } = useContext(ThemeContext);

  // const menuItems = useMemo(
  //   () => [
  //     { id: "dashboard", title: "My Dashboard & Wallet", icon: Images.Fh_Dashboard_Icon_2026 },
  //     { id: "pinned", title: "Pinned Profiles", icon: Images.pin },
  //     { id: "blocked", title: "Blocked Profiles", icon: Images.blockNew },
  //     { id: "booking", title: "Booking List", icon: Images.BookingNew },
  //     { id: "near", title: "Near to Me", icon: Images.pin_location_icon },
  //     { id: "ssdsadettings", title: "Settings", icon: Images.setting_new },
  //     { id: "help", title: "Help & Support", icon: Images.handshake },
  //     { id: "terms", title: "Terms of Policies", icon: Images.Termsofpolicy },
  //     { id: "logout", title: "Logout", icon: Images.logouticon },
  //   ],
  //   []
  // );
  const menuItems = useMemo(
    () => [
      {
        id: "dashboard",
        title: "My Dashboard",
        icon: Images.Fh_Dashboard_Icon_2026,
        screen: "ShootingLocationSetting",
      },
      {
        id: "pinned",
        title: "Pinned Profiles",
        icon: Images.pin,
        screen: "Pinned Profiles",
      },
      {
        id: "blocked",
        title: "Blocked Profiles",
        icon: Images.blockNew,
        screen: "Blocked Profiles",
      },
      {
        id: "booking",
        title: "Booking List",
        icon: Images.BookingNew,
        screen: "Booking List",
      },
      {
        id: "near",
        title: "Near to Me",
        icon: Images.pin_location_icon,
        screen: "Near to Me",
      },
      {
        id: "ssdsadettings",
        title: "Settings",
        icon: Images.setting_new,
        screen: "Settings",
      },
      {
        id: "help",
        title: "Help & Support",
        icon: Images.handshake,
        screen: "Help & Support",
      },
      {
        id: "terms",
        title: "Terms of Policies",
        icon: Images.Termsofpolicy,
        screen: "Terms of Policies",
      },
      {
        id: "logout",
        title: "Logout",
        icon: Images.logouticon,
        screen: "Logout",
      },
    ],
    []
  );
  const handlePress = (item) => {
    setModalVisible(false);
    navigation.navigate(item.title);
  };


  return (
    <View style={styles.container}>
      {/* Floating Button */}
      <TouchableOpacity
        style={styles.iconWrapper}
        onPress={() => setModalVisible(true)}
      >

        <Image style={styles.menuIcon} source={Images.Fh_Menu_Icon} />

      </TouchableOpacity>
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
                    style={[styles.menuButton, { backgroundColor: backgroundColorSecondary }]}
                    onPress={() => {
                      setModalVisible(false);
                      navigation.navigate(item.screen); 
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

const styles = StyleSheet.create({

  modal: {
    margin: 0,
    height: '100%',
    width: '100%'
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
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
    paddingVertical: 10,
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
    width: 35,
    height: 35,
    borderRadis: 2,
    resizeMode: "center",
    marginRight: 3,
  },

  menuText: {
    fontSize: 20,
    fontWeight: "600",
    flexShrink: 1,
    paddingHorizontal: 6
  },
  arrowRight: {
    marginLeft: 'auto'
  },

  profileButton: {
    width: 150,
    height: 150,
    borderRadius: 100,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
});
