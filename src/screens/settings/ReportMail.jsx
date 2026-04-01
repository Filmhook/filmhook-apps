// import FastImage from '@d11/react-native-fast-image';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import React, { useContext, useEffect, useState } from 'react';
// import { Linking, StyleSheet, } from 'react-native';
// import {
//   responsiveFontSize,
//   responsiveHeight,
//   responsiveWidth,
// } from 'react-native-responsive-dimensions';
// import privateAPI from '../../api/privateAPI';
// import { ScrollView, Text, TextInput, TouchableOpacity, View } from '../../components/themed';
// import { ThemeContext } from '../../theme/ThemeProvider';

// const ReportMail = () => {
//   const [data, setData] = useState('');
//   const [usertype, setUsertype] = useState(null);
//   const recipient = 'support@film-hookmediaapps.com';
//   const theme = useContext(ThemeContext)
//   const [subject, setSubject] = useState('');
//   const [message, setMessage] = useState('');
//   const { backgroundColor, color } = useContext(ThemeContext);

//   const openEmailClient = () => {
//     const url = `mailto:${recipient}?subject=${encodeURIComponent(
//       subject,
//     )}&body=${encodeURIComponent(message)}`;

//     Linking.openURL(url).catch(err => console.error('An error occurred', err));
//   };

//   useEffect(() => {
//     const fetchData = async () => {
//       const userId = await AsyncStorage.getItem('userId');
//       const url = 'user/getUserId';
//       const data = {
//         userId: userId,
//       };
//       try {
//         const response = await privateAPI.post(url, data, {});
//         console.log(response.data);
//         setData(response.data.data);
//       } catch (error) {
//         console.log('Error:', error);
//       }
//     };

//     fetchData();
//   }, []);

//   useEffect(() => {
//     const fetchUsertype = async () => {
//       try {
//         const usertypeValue = await AsyncStorage.getItem('usertype');
//         if (usertypeValue !== null) {
//           setUsertype(usertypeValue);
//         }
//       } catch (error) {
//         console.error('Error fetching usertype from AsyncStorage:', error);
//       }
//     };
//     fetchUsertype();
//   }, []);

//   return (
//     <ScrollView style={[styles.container, { backgroundColor }]}>
//       <View style={[styles.mainContainer, { backgroundColor }]}>
//         <View style={styles.reportTextBox}>
//           <Text
//             style={[styles.reportText, { color: color }]}
//           >
//             Report Issues
//           </Text>
//         </View>
//         <View>
//           <View style={styles.imageContainer}>
//             <TouchableOpacity style={styles.profileImageWrapper}>
//               <FastImage source={{ uri: data?.userProfilePic }} style={styles.profileImage} />
//             </TouchableOpacity>
//             <View style={styles.userInfo}>
//               <Text style={[styles.userName, { color: color }]}>{data.userName}</Text>
//               <Text style={[styles.usertype, { color: color }]}>{usertype}</Text>
//             </View>
//           </View>

//           <View style={{ marginTop: responsiveHeight(3) }}>
//             <Text
//               style={[styles.subjectText, { color: color }]}
//             >
//               Subject:
//             </Text>
//             <View style={styles.inputContainer}>
//               <TextInput
//                 placeholder="Title"
//                 placeholderTextColor={theme.color}
//                 value={subject}
//                 onChangeText={text => setSubject(text)}
//                 style={[styles.input, { backgroundColor: theme.backgroundColor }]}
//               />
//             </View>
//           </View>
//           <View style={{ marginTop: responsiveHeight(3) }}>
//             <Text style={[styles.messageText, { color: color }]}>Message:</Text>
//             <View style={styles.multilineInputContainer}>
//               <TextInput
//                 placeholder="Compose email"
//                 placeholderTextColor={theme.color}
//                 multiline
//                 value={message}
//                 onChangeText={text => setMessage(text)}
//                 style={[styles.multilineInput, { backgroundColor: theme.backgroundColor }]}
//               />
//             </View>
//           </View>
//           <TouchableOpacity style={styles.submitButton} onPress={openEmailClient}>
//             <Text style={styles.submitButtonText}>Submit</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </ScrollView>
//   );
// };

// export default ReportMail;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1
//   },
//   mainContainer: {
//     flex: 1,
//     paddingVertical: responsiveHeight(2),
//   },
//   reportTextBox: {
//     justifyContent: 'center',
//     alignItems: 'center'
//   },
//   reportText: {
//     fontSize: responsiveFontSize(4),
//     fontWeight: '900',
//     textDecorationLine: 'underline',
//   },
//   profileImageWrapper: {
//     borderRadius: responsiveHeight(4),
//     width: responsiveWidth(12),
//     height: responsiveHeight(6),
//     top: responsiveHeight(0.5),
//     left: responsiveWidth(1.5),
//   },
//   profileImage: {
//     height: '100%',
//     width: '100%',
//     borderRadius: responsiveHeight(5),
//   },
//   imageContainer: {
//     flexDirection: 'row',
//     marginLeft: responsiveWidth(3),
//     marginTop: responsiveHeight(2),
//     backgroundColor: 'white',
//     borderRadius: responsiveHeight(5),
//     width: responsiveWidth(15),
//     height: responsiveHeight(7),
//     shadowColor: 'blue',
//     shadowOffset: { width: 0, height: 0.1 },
//     shadowOpacity: 0.8,
//     shadowRadius: 10,
//     elevation: 10,
//   },
//   userInfo: {
//     flexDirection: 'column',
//     width: responsiveWidth(78),
//     left: responsiveWidth(5),
//     height: 70,
//   },
//   userName: {
//     color: 'black',
//     fontSize: responsiveHeight(2),
//     fontWeight: '600',
//   },
//   usertype: {
//     color: 'black',
//     fontSize: responsiveFontSize(1.5),
//     fontWeight: '600',
//   },
//   subjectText: {
//     marginLeft: responsiveWidth(5),
//     fontWeight: '600',
//     fontSize: responsiveFontSize(2.2),
//     marginBottom: responsiveHeight(1),
//   },
//   inputContainer: {
//     height: responsiveHeight(6),
//     width: '90%',
//     alignSelf: 'center',   // ✅ center instead of marginLeft
//     borderRadius: responsiveHeight(1),
//     paddingHorizontal: responsiveWidth(3),
//     justifyContent: 'center',
//     elevation: 2
//   },
//   input: {
//     fontSize: responsiveFontSize(2),
//     fontWeight: '500',
//   },
//   messageText: {
//     marginLeft: responsiveWidth(5),
//     fontWeight: '600',
//     fontSize: responsiveFontSize(2.2),
//     marginBottom: responsiveHeight(1),
//   },
//   multilineInputContainer: {
//     height: responsiveHeight(18),
//     width: '90%',
//     alignSelf: 'center',   // ✅ center
//     borderRadius: responsiveHeight(1),
//     // backgroundColor: '#E5E5E5',
//     paddingHorizontal: responsiveWidth(3),
//     paddingTop: responsiveHeight(1),
//     elevation: 2
//   },
//   multilineInput: {
//     fontSize: responsiveFontSize(2),
//     fontWeight: '500',
//     padding: responsiveWidth(2),
//     textAlignVertical: 'top',
//   },
//   submitButton: {
//     justifyContent: 'center',
//     alignItems: 'center',
//     height: responsiveHeight(5),
//     width: '40%',
//     alignSelf: 'center',
//     marginTop: responsiveHeight(4),
//     borderRadius: responsiveHeight(1.2),
//     backgroundColor: '#00A2E8',
//     elevation: 5,
//     shadowColor: '#000',
//     shadowOpacity: 0.2,
//     shadowOffset: { width: 0, height: 2 },
//     shadowRadius: 4,
//   },
//   submitButtonText: {
//     color: 'white',
//     fontSize: responsiveFontSize(2),
//     fontWeight: '600',
//   },
// });

import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@react-native-vector-icons/feather';
import React, { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { getUserId } from '../../utils/utils';
const ReportIssuesScreen = () => {
  const [priority, setPriority] = useState('Low');
  const [data, setData] = useState('');
  const [userLoading, setUserLoading] = useState(true);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  useEffect(() => {
    const fetchData = async () => {
      const userId = await AsyncStorage.getItem('userId');
      const url = 'user/getUserId';
      const payload = { userId };
      try {
        setUserLoading(true);
        const response = await privateAPI.post(url, payload);
        setData(response.data.data);
      } catch (error) {
        console.log('Error fetching user:', error);
      } finally {
        setUserLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const jwt = await AsyncStorage.getItem('jwt');

      const payload = {
        type: 'OTHERS',
        referenceId: 4,
        reporterUserId: Number(userId),
        reason: 'Spam content',
        additionalComments: 'This post contains inappropriate content',
        subject: subject || 'Inappropriate Post',
        message: message || 'User posted offensive content',
        priority: (priority || 'Low').toUpperCase(),
      };

      const formData = new FormData();
      formData.append('data', JSON.stringify(payload));

      if (file?.uri) {
        formData.append('file', {
          uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
          name: file.name || 'report.jpg',
          type: file.type || 'image/jpeg',
        });
      }

      const response = await privateAPI.post('/api/reports/story', formData, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
      });

      console.log('SUCCESS:', response?.data);
    } catch (error) {
      console.log('FULL ERROR =>', JSON.stringify(error, null, 2));
      console.log('RESPONSE DATA =>', error?.response?.data);
      console.log('MESSAGE =>', error?.message);
    }
  };



  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
      },
      response => {
        if (response.didCancel) return;
        if (response.errorCode) {
          console.log('ImagePicker Error:', response.errorMessage);
          return;
        }

        const asset = response.assets?.[0];
        if (!asset?.uri) return;

        setFile({
          uri: asset.uri,
          type: asset.type || 'image/jpeg',
          name: asset.fileName || `report_${Date.now()}.jpg`,
        });
      },
    );
  };


  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <LinearGradient
        colors={['#07a4f5', '#afb1b9']}
        style={styles.header}
      >
        <View style={styles.profileRow}>
          <Image
            source={{ uri: data?.userProfilePic }}
            style={styles.avatar}
          />

          <Text style={styles.username}>
            {data?.userName || 'User Name'}
          </Text>
        </View>
      </LinearGradient>
      <View style={styles.card}>
        <Text style={styles.title}>Report Issues</Text>

        <View style={styles.statusCard}>
          <Text style={styles.sectionTitle}>Issue Status Overview</Text>

          <View style={styles.statusRow}>
            {[
              { label: 'Reported', color: "#07a4f5", count: 5, icon: 'file-text' },
              { label: 'In Review', color: '#F2994A', count: 2, icon: 'clock' },
              { label: 'Solved', color: '#27AE60', count: 8, icon: 'check' },
            ].map((item, index) => (
              <View key={index} style={styles.statusItem}>
                <View style={[styles.circle, { borderColor: item.color }]}>
                  <Feather
                    name={item.icon}
                    size={12}
                    color={item.color}
                    style={styles.icon}
                  />
                  <Text style={[styles.count, { color: item.color }]}>
                    {item.count}
                  </Text>
                </View>
                <Text style={styles.statusText}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.inputCard}>
          <Text style={styles.label}>Subject:</Text>
          <View style={styles.inputWrapper}>
            <View style={styles.iconBox}>
              <Feather name="tag" size={16} color="#07a4f5" />
            </View>
            <TextInput
              placeholder="Title"
              style={styles.inputBox}
              value={subject}
              onChangeText={setSubject}
            />
          </View>
        </View>

        <View style={styles.inputCard}>
          <Text style={styles.label}>Message:</Text>
          <View style={styles.inputWrapper}>
            <View style={styles.iconBox}>
              <Feather name="edit-2" size={16} color="#07a4f5" />
            </View>
            <TextInput
              placeholder="Compose email"
              style={[styles.inputBox, styles.inputBoxMultiline]}
              multiline
              value={message}
              onChangeText={setMessage}
            />
          </View>
        </View>

        <Text style={styles.label}>Priority</Text>
        <View style={styles.priorityRow}>
          {['Low', 'Medium', 'High'].map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setPriority(item)}
              style={[
                styles.priorityBtn,
                priority === item && styles.activePriority,
              ]}
            >
              <Text
                style={[
                  styles.priorityText,
                  priority === item && { color: '#000' },
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.bottomRow}>
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            <Text style={styles.submitText}>Submit</Text>
          </TouchableOpacity>
          {file && (
            <Image
              source={{ uri: file.uri }}
              style={{
                width: 80,
                height: 80,
                borderRadius: 10,
                marginTop: 10,
              }}
            />
          )}
          <TouchableOpacity style={styles.attachRow} onPress={pickImage}>
            <FastImage
              source={Images.linklight}
              style={styles.Icons}
            />
            <Text style={{ marginLeft: 5 }}>
              {file ? 'Photo Selected' : 'Attach Photo'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default ReportIssuesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  header: {
    height: 140,
    padding: 20,
    justifyContent: 'flex-end',
  },

  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#f5f5f5',
    marginRight: 10,
    zIndex: 10,
    top: 10
  },
  username: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#ffffff',
    marginTop: -30,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 15,
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 25,
  },

  sectionTitle: {
    fontWeight: '600',
    marginBottom: 10,
  },
  statusText: {
    fontSize: 12,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  statusItem: {
    alignItems: 'center',
  },

  circle: {
    width: 55,
    height: 55,
    borderRadius: 30,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    position: 'relative',
  },
  icon: {
    position: 'absolute',
    top: 17,
    left: 6,
  },
  inputCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 15,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
  },

  label: {
    fontSize: 13,
    marginBottom: 5,
    fontWeight: '500',
    marginLeft: 50
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: "flex-start"
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  inputBox: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  inputBoxMultiline: {
    height: 90,
    textAlignVertical: 'top',
  },
  priorityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    padding: 5,
    marginBottom: 20,
  },
  priorityBtn: {
    flex: 1,
    padding: 8,
    alignItems: 'center',
    borderRadius: 20,
  },
  activePriority: {
    backgroundColor: '#fff',
  },
  priorityText: {
    fontSize: 13,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  submitBtn: {
    backgroundColor: "#07a4f5",
    paddingVertical: 12,
    paddingHorizontal: 50,
    borderRadius: 25,
  },
  submitText: {
    color: '#fff',
    fontWeight: '600',
  },
  attachRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  Icons: {
    height: 40,
    width: 40,
  },
});