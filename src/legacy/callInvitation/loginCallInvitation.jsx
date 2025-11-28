import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
// import * as ZIM from 'zego-zim-react-native';
// import * as ZPNs from 'zego-zpns-react-native';
// import ZegoUIKitPrebuiltCallService, {
//   ZegoCallInvitationDialog,
//   ZegoUIKitPrebuiltCallWaitingScreen,
//   ZegoUIKitPrebuiltCallInCallScreen,
//   ZegoSendCallInvitationButton,
//   ZegoMenuBarButtonName,
//   ZegoUIKitPrebuiltCallFloatingMinimizedView,
//   ZegoCountdownLabel,
// } from '@zegocloud/zego-uikit-prebuilt-call-rn';
import { ZegoLayoutMode, ZegoViewPosition } from '@zegocloud/zego-uikit-rn';

const ZEGO_APP_ID = 262678674;
const ZEGO_SIGN_KEY = '7beb42d353c26e23e92d10ee2d806c765d6b903cc0cc14eeb5a34a58d1fe05a5';

const loginCallInvitation = async (userID, userName, navigation, profilePic) => {
  //   return ZegoUIKitPrebuiltCallService.init(
  //     ZEGO_APP_ID,
  //     ZEGO_SIGN_KEY,
  //     userID,
  //     userName,
  //     [ZIM, ZPNs],
  //     {
  //       ringtoneConfig: {
  //         incomingCallFileName: 'zego_incoming.mp3',
  //         outgoingCallFileName: 'zego_outgoing.mp3',
  //       },
  //       // avatarBuilder: (invitees) => {
  //       //   console.log('invitees invitees -----> ', invitees);
  //       //   return (
  //       //     <View style={{ width: '100%', height: '100%' }}>
  //       //       <Image
  //       //         style={{ width: '100%', height: '100%' }}
  //       //         resizeMode="cover"
  //       //         source={{
  //       //           uri:
  //       //             profilePic ||
  //       //             `https://static.vecteezy.com/system/resources/thumbnails/008/846/297/small_2x/cute-boy-avatar-png.png`,
  //       //         }}
  //       //       />
  //       //     </View>
  //       //   );
  //       // },
  //       requireConfig: (data) => {
  //         return {
  //           timingConfig: {
  //             isDurationVisible: true,
  //             onDurationUpdate: (duration) => {
  //               console.log('########CallWithInvitation onDurationUpdate', duration);
  //               if (duration === 10 * 60) {
  //                 ZegoUIKitPrebuiltCallService.hangUp();
  //               }
  //             },
  //           },
  //         };
  //       },
  //       notifyWhenAppRunningInBackgroundOrQuit: true,
  //       isIOSSandboxEnvironment: true,
  //       androidNotificationConfig: {
  //         channelID: 'ZegoUIKit',
  //         channelName: 'ZegoUIKit',
  //       },
  //     }
  //   // ).then(() => {
  //   //   // /////////////////////////
  //   //   ZegoUIKitPrebuiltCallService.requestSystemAlertWindow({
  //   //     message:
  //   //       'We need your consent for the following permissions in order to use the offline call function properly',
  //   //     allow: 'Allow',
  //   //     deny: 'Deny',
  //   //   });
  //   //   // /////////////////////////
  //   // }
  // );

  return console.log('loginCallInvitation');
};

export default loginCallInvitation;
