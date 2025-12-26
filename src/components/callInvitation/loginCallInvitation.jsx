import * as ZIM from 'zego-zim-react-native';
import * as ZPNs from 'zego-zpns-react-native';
// import ZegoUIKitPrebuiltCallService from '@zegocloud/zego-uikit-prebuilt-call-rn';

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
// );
};

export default loginCallInvitation;
