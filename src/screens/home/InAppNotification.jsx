import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  SafeAreaView,
  ScrollView,
  TextInput,
} from 'react-native';
import privateAPI from '../../api/privateAPI';
import moment from 'moment';
import { useNavigation } from '@react-navigation/native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Icon from '@react-native-vector-icons/material-design-icons';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { Ionicons } from '@expo/vector-icons';
import MaterialIcons from '@react-native-vector-icons/material-design-icons';
import { ThemeContext } from '../../theme/ThemeProvider';
import fallbackImage from '../../Assets/Userprofile_And_Fonts/Filmhook_UserProfileNew.png';
import { Images } from '../../../src/constants/assetsImports';
const InAppNotification = ({ openInApp, setInApp }) => {
  const navigation = useNavigation();
  const [refresh, setRefresh] = useState(false);
  const { backgroundColor, color } = useContext(ThemeContext);

  const [notify, setNotify] = useState([]);
  const [notifyIds, setNotifyIds] = useState([]); // State to store ids

  useEffect(() => {
    const fetchNotify = async () => {
      try {
        const res = await privateAPI.get('/chat/getInAppNotification');
        const notifications = res.data.data.notifications;

        // Extract the 'id' from each notification and store them in notifyIds
        const ids = notifications.map(notification => notification.id);

        setNotify(notifications);

        setNotifyIds(ids);
      } catch (error) {
        console.log('Error fetching live details', error, 'InappNotification');
      }
    };

    fetchNotify();
  }, [openInApp, refresh]);

  const notifyRedirect = async (type, notifyId, PostId, senderId, profilePic, senderName) => {
    console.log('notify postid', type);

    const data = { userId: senderId, profilePicUrl: profilePic, userName: senderName };
    try {
      const res = await privateAPI.post('/chat/updateInAppNotification', {
        inAppNotificationId: notifyId,
      });
      setInApp(false);
      console.log('Read updated');
      if (type === 'chat') {
        navigation.navigate('ChatScreen', { data });
      } else if (type === 'Tagged') {
        navigation.navigate('TaggedPost', { PostId: PostId });
      } else if (type === 'marketPlace') {
        navigation.navigate('ChatScreenListBuySell');
      } else if (type === 'shootingLocation') {
        navigation.navigate('ShootingLocationChatList');
      } else {
        navigation.navigate('GoLive');
      }
    } catch (e) {
      console.log('Something went wrong update in read notifyRedirect');
    }
  };

  return (
    <View>
      <Modal animationType="slide" transparent={false} visible={openInApp}>
        <View style={[styles.header, { backgroundColor, color: color }]}>
          <Text style={[styles.title, { backgroundColor, color: color }]}>Notifications</Text>
          <TouchableOpacity onPress={() => setInApp(false)} style={styles.touchableArea}>
            <Icon name="close" size={30} color={color} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={notify}
          contentContainerStyle={{
            padding: 5,
            backgroundColor,
          }}
          style={{ backgroundColor }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                notifyRedirect(
                  item?.userType,
                  item?.inAppNotificationId,
                  item?.postId,
                  item?.senderId,
                  item?.profilePicUrl,
                  item?.senderName,
                )
              }
              style={
                item?.isRead
                  ? { ...styles.list, backgroundColor }
                  : { ...styles.list, backgroundColor }
              }
            >
              <View>
                <Image
                  source={item?.profilePicUrl ? { uri: item.profilePicUrl } : Images.profile3d}
                  style={styles.profilePic}
                />
                {item?.userType == 'chat' ? (
                  <View style={styles.iconContainer}>
                    <Icon name="chat" size={20} color="white" />
                  </View>
                ) : item?.userType == 'Tagged' ? (
                  <View style={styles.iconContainer}>
                    <FontAwesome name="users" size={18} color="white" />
                  </View>
                ) : item?.userType == 'marketPlace' ? (
                  <View style={styles.iconContainer}>
                    <MaterialCommunityIcons name="storefront-outline" size={22} color="white" />
                  </View>
                ) : item?.userType == 'shootingLocation' ? (
                  <View style={styles.iconContainer}>
                    <MaterialIcons name="location-on" size={24} color="white" />
                  </View>
                ) : (
                  <View style={styles.iconContainer}>
                    <FontAwesome name="video-camera" size={18} color="white" />
                  </View>
                )}
              </View>

              <View
                style={{
                  padding: responsiveWidth(3),
                  backgroundColor,
                  borderRadius: responsiveWidth(2),
                  shadowColor: '#000',
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  shadowOffset: { width: 0, height: 2 },
                }}
              >
                {/* Item Message */}
                <Text numberOfLines={2} style={[styles.itemMsg, { color: color }]}>
                  {item?.message}
                </Text>
                <Text style={[styles.createdTime, { color: color }]}>
                  {moment(item?.createdOn).fromNow()}
                </Text>
                <View
                  style={{
                    width: responsiveWidth(10),
                    height: responsiveHeight(3),
                    left: responsiveWidth(60),
                    marginTop: responsiveHeight(-1.8),
                  }}
                >
                  <Image
                    source={Images.camera}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  ></Image>
                </View>

                {/* Action Buttons */}
                {!item.currentStatus &&
                  (item?.userType === 'marketPlace' || item?.userType === 'shootingLocation') && (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'flex-end',
                        marginTop: responsiveHeight(1),
                        gap: responsiveWidth(3),
                      }}
                    >
                      {/* Decline Button */}
                      <TouchableOpacity
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: responsiveWidth(4),
                          paddingVertical: responsiveWidth(2),
                          borderRadius: responsiveWidth(2),
                          backgroundColor: '#FF4D4D',
                          shadowColor: '#FF4D4D',
                          shadowOpacity: 0.3,
                          shadowRadius: 6,
                          shadowOffset: { width: 0, height: 2 },
                        }}
                        onPress={() => decline(item.id, item.userType)}
                      >
                        <Icon name="close" size={20} color="#ed5f22" />
                        <Text
                          style={{
                            color: 'white',
                            fontWeight: '700',
                            marginLeft: responsiveWidth(1),
                          }}
                        >
                          Decline
                        </Text>
                      </TouchableOpacity>

                      {/* Accept Button */}
                      <TouchableOpacity
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: responsiveWidth(4),
                          paddingVertical: responsiveWidth(2),
                          borderRadius: responsiveWidth(2),
                          backgroundColor: '#4CAF50',
                          shadowColor: '#4CAF50',
                          shadowOpacity: 0.3,
                          shadowRadius: 6,
                          shadowOffset: { width: 0, height: 2 },
                        }}
                        onPress={() => accept(item.id, item.userType)}
                      >
                        <Icon name="check" size={20} color="#37e85a" />
                        <Text
                          style={{
                            color: 'white',
                            fontWeight: '700',
                            marginLeft: responsiveWidth(1),
                          }}
                        >
                          Accept
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}

                {/* Additional Data Display */}
                {item.currentStatus && (
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'flex-end',
                      marginTop: responsiveHeight(1),
                    }}
                  >
                    <Text style={{ color: '#333', fontWeight: '600' }}>{item.additionalData}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}
          keyExtractor={(item, index) => index.toString()}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  closeBtn: {
    backgroundColor: '#333',
  },
  header: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: responsiveFontSize(3.5),
    color: '#333',
    fontWeight: '800',
    fontFamily: 'Quicksand-SemiBold',
  },
  touchableArea: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtn: {
    backgroundColor: '#333',
    color: '#fff',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  list: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 5,
    flexDirection: 'row',
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: '700',
    flexWrap: 'wrap',
    color: '#333',
  },
  itemMsg: {
    fontSize: 16,
    fontWeight: '600',
    width: responsiveWidth(75),
  },
  profilePic: {
    width: 60,
    height: 60,
    borderRadius: 50,
    marginRight: 10,
    position: 'relative',
  },
  createdTime: {
    color: '#333',
    fontWeight: '400',
    fontSize: responsiveFontSize(1.5),
  },
  iconContainer: {
    height: responsiveWidth(8),
    width: responsiveWidth(8),
    borderRadius: responsiveWidth(8),
    backgroundColor: '#0366fa',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: responsiveHeight(4),
    left: responsiveWidth(8),
  },
});

export default InAppNotification;
