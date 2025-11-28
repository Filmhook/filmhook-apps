// import {
//   View,
//   SafeAreaView,
//   Text,
//   Image,
//   StyleSheet,
//   Modal,
//   FlatList,
//   TouchableOpacity,
//   TouchableWithoutFeedback,
//   Dimensions
// } from 'react-native';
// import { StoryContainer } from 'react-native-story-view';
// import { useEffect, useState, useRef } from 'react';
// import { useStoryStore } from '../../../stores/useStoryStore';
// import { useRoute, useNavigation } from '@react-navigation/native';
// import { getUserId } from '../../../../src/utils/utils';
// import { Images } from '../../../../src/constants/assetsImports';
// import { StoryServices } from '../../../../src/hooks/services';
// import { Ionicons } from '@react-native-vector-icons/ionicons';
// import FAIcons from 'react-native-vector-icons/FontAwesome';

// const Status = () => {
//   const route = useRoute();
//   const { storyMedia } = route.params;
//   // console.log(storyMedia.map((e) => e.description), "storyMedia=====")

//   const navigation = useNavigation();
//   const markStoryAsSeen = useStoryStore((state) => state.markStoryAsSeen);

//   const multiStoryRef = useRef(null);
//   const [stories, setStories] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [profileUrl, setProfileUrl] = useState('');
//   const [userName, setUserName] = useState('');
//   const [elapsedTime, setElapsedTime] = useState('');
//   const [viewCount, setViewCount] = useState(0);
//   const [viewers, setViewers] = useState([]);
//   const [isViewerModalVisible, setViewerModalVisible] = useState(false);
//   const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
//   const [likecount, setlikecount] = useState();
//   const [index, setIndex] = useState(0);

//   const { selectedIndex = 0, allStories = [] } = route.params;
//   const [currentUserIndex, setCurrentUserIndex] = useState(selectedIndex);
//   const [modalVisible, setModalVisible] = useState(false);

//   const openOptions = () => setModalVisible(true);
//   const closeOptions = () => setModalVisible(false);

//   const handleReportStory = () => {
//     closeOptions();
//     // Implement report logic here
//     console.log('Report Story pressed');
//   };
//   const currentUser = allStories[currentUserIndex];
//   const currentUserId = currentUser?.id;
//   const [loggedInUserId, setLoggedInUserId] = useState(null);

//   useEffect(() => {
//     const fetchStory = async () => {
//       try {
//         setLoading(true);
//         const viewerId = await getUserId();
//         setLoggedInUserId(viewerId);
//         const storyData = await StoryServices.getUserStories(currentUserId);
//         const allStoryItems = [];

//         if (storyData.length === 0) {
//           handleStoriesComplete();
//           return;
//         }
//         const storyInfo = storyData[0];
//         setUserName(storyInfo?.userName || '');
//         setProfileUrl(storyInfo?.profileUrl || '');
//         setElapsedTime(storyInfo?.fileOutputWebModel?.[0]?.elapsedTime || '');

//         // 👁 Track Views for other users only
//         if (viewerId && `${viewerId}` !== `${currentUserId}`) {
//           const trackPromises = storyInfo?.fileOutputWebModel?.map((media) => {
//             return StoryServices.trackStoryView({
//               storyId: media.storyId,
//               mediaFileId: media.id,
//               viewerId,
//             });
//           });

//           await Promise.all(trackPromises);
//           console.log('✅ View tracked for all media');

//           // Re-fetch updated story to get updated view count
//           const updatedData = await StoryServices.getUserStories(currentUserId);
//           const updatedInfo = updatedData?.[0];
//           const viewedMedia = updatedInfo?.fileOutputWebModel?.find((m) => m.viewCount > 0);

//           setViewCount(viewedMedia?.viewCount || 0);
//           setViewers(viewedMedia?.viewedBy || []);
//           for (i = 0; i <= storyMedia.length; i++) {
//             console.log(i, "index");
//             setIndex(i)
//           }
//           updatedInfo?.fileOutputWebModel?.forEach((item, i) => {
//             const type = item?.type?.toLowerCase();
//             const isValid = item?.filePath && (type === 'image' || type === 'video');
//             if (isValid) {
//               allStoryItems.push({
//                 url: item.filePath,
//                 type,
//                 duration: type === 'image' ? 5 : 15,
//                 viewCount: item.viewCount || 0,
//                 likedCount: item.likedCount || 0,
//                 isLiked: item.viewedBy?.some((v) => `${v.viewerId}` === `${viewerId}` && v.liked) || false,
//                 storyId: item.storyId,
//                 mediaId: item.id,
//                 description: storyMedia?.[i]?.description || '', // ✅ CORRECT
//               });
//             }
//           });

//         } else {
//           // 👤 It's your story, or viewer not available — just show
//           storyInfo?.fileOutputWebModel?.forEach((item) => {
//             const type = item?.type?.toLowerCase();
//             const isValid =
//               item?.filePath && (type === 'image' || type === 'video');

//             if (isValid) {
//               // console.log(storyMedia.forEach, "testing story")

//               allStoryItems.push({
//                 url: item.filePath,
//                 type,
//                 duration: type === 'image' ? 5 : 15,
//                 viewCount: item.viewCount || 0,
//                 likedCount: item.likedCount || 0,
//                 isLiked: item.viewedBy?.some((v) => `${v.viewerId}` === `${viewerId}` && v.liked) || false,
//                 storyId: item.storyId,
//                 mediaId: item.id,
//                 description: storyMedia?.[index]?.description || '', // ✅ FIXED

//               });
//             }
//           });

//           const lastViewed = storyInfo.fileOutputWebModel?.find((item) => item.viewCount > 0);
//           setViewCount(lastViewed?.viewCount || 0);
//           setViewers(lastViewed?.viewedBy || []);
//         }
//         // console.log("Mapped stories with descriptions:", storyMedia.map(s => s.description));

//         setStories(allStoryItems);
//       } catch (e) {
//         console.log(`❌ Error in fetchStory:`, e);
//         setStories([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (currentUserId) {
//       fetchStory();
//     }
//   }, [currentUserId]);

//   const handleStoriesComplete = () => {
//     markStoryAsSeen(currentUserId);
//     if (currentUserIndex < allStories.length - 1) {
//       setCurrentUserIndex((prev) => prev + 1);
//     } else {
//       navigation.navigate('Homecontents');
//     }
//   };

//   const handleLikeStory = async (storyId, mediaId, index) => {
//     try {
//       const userId = await getUserId();
//       const currentMedia = stories[index];
//       const currentlyLiked = currentMedia?.isLiked;

//       const response = await StoryServices.likeStory({
//         storyId,
//         mediaFileId: mediaId,
//         viewerId: userId,
//         liked: !currentlyLiked, // toggle like state
//       });

//       // Get updated story data from backend
//       const updatedData = await StoryServices.getUserStories(currentUserId);
//       const updatedInfo = updatedData?.[0];
//       console.log(updatedInfo, "updated info");
//       if (!updatedInfo) return;
//       const updatedStory = updatedInfo.fileOutputWebModel?.map((item) => ({
//         url: item.filePath,
//         type: item.type?.toLowerCase(),
//         duration: item.type?.toLowerCase() === 'image' ? 5 : 15,
//         viewCount: item.viewCount || 0,
//         likedCount: item.likedCount || 0,
//         isLiked: item.viewedBy?.some(
//           (v) => `${v.viewerId}` === `${userId}` && v.liked
//         ),
//         storyId: item.storyId,
//         mediaId: item.id,
//         viewedBy: item.viewedBy || [],
//         description: item.description || '', // ✅ ADD THIS

//       }));

//       setStories(updatedStory);

//       // Set current like count from the updated media
//       const updatedMedia = updatedStory?.[index];
//       setlikecount(updatedMedia?.likedCount || 0);
//     } catch (err) {
//       console.log(`❌ Error toggling like:`, err);
//     }
//   };

//   return (
//     <SafeAreaView style={{ backgroundColor: 'black', flex: 1 }}>
//       {!loading && stories.length > 0 ? (
//         <>
//           <StoryContainer
//             visible={true}
//             extended={true}
//             ref={multiStoryRef}
//             onComplete={handleStoriesComplete}
//             stories={stories}
//             durationSingleCallback={(index) => setCurrentMediaIndex(index)} // 👈 track index
//             currentIndex={0}
//             enableProgress
//             progressIndex={0}
//           />

//           {/* 👤 User Info Overlay */}
//           <View style={styles.userInfo}>
//             <View style={{ flexDirection: 'row', alignItems: "center" }}>
//               <Image source={profileUrl ? { uri: profileUrl } : Images.profile3d} style={styles.profilePic} />
//               <View style={styles.nameAndTime}>
//                 <TouchableOpacity onPress={() => navigation.navigate('ChatScreen', { data: currentUser })}>
//                   <Text style={styles.userName}>{userName}</Text>
//                 </TouchableOpacity>
//                 <Text style={styles.timeText}>{elapsedTime}</Text>
//               </View>
//             </View>
//             <TouchableOpacity onPress={openOptions}>
//               <Image source={Images.see_morelight} style={{ width: 30, height: 30 }} />
//             </TouchableOpacity>
//           </View>
//           <Modal
//             transparent
//             visible={modalVisible}
//             animationType="fade"
//             onRequestClose={closeOptions}
//           >
//             <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closeOptions}>
//               <View style={styles.modalContent}>
//                 <TouchableOpacity onPress={handleReportStory}>
//                   <Text style={styles.optionText}>Report Story</Text>
//                 </TouchableOpacity>
//               </View>
//             </TouchableOpacity>
//           </Modal>

//           <View style={{ flexDirection: "row", alignItems: 'center', justifyContent: "flex-end", gap: 20 }}>
//             {/* 👁 View Count Overlay */}
//             {loggedInUserId && `${currentUserId}` === `${loggedInUserId}` && (
//               <TouchableOpacity
//                 style={styles.viewCountBadge}
//                 onPress={() => setViewerModalVisible(true)}>
//                 <IonIcons size={25} color="white" name='eye' />
//                 <Text style={styles.viewCountText}>{viewCount}</Text>
//               </TouchableOpacity>
//             )}

//             <TouchableOpacity
//               style={styles.likeCountBadge}
//               onPress={() => {
//                 const currentMedia = stories[currentMediaIndex];
//                 if (currentMedia?.storyId && currentMedia?.mediaId) {
//                   handleLikeStory(currentMedia.storyId, currentMedia.mediaId, currentMediaIndex);
//                 }
//               }}
//             >
//               <FAIcons
//                 name={stories[currentMediaIndex]?.isLiked ? 'thumbs-up' : 'thumbs-o-up'}
//                 size={25}
//                 color="white"
//               />
//               <Text style={styles.viewCountText}>
//                 {likecount || 0}
//               </Text>
//             </TouchableOpacity>

//           </View>

//           {stories[currentMediaIndex]?.description ? (
//             <View style={styles.descriptionOverlay}>
//               <Text style={styles.descriptionText}>
//                 {stories[currentMediaIndex]?.description}
//               </Text>
//             </View>
//           ) : null}

//           {/* <View style={styles.descriptionOverlay}>
//             <Text style={styles.descriptionText}>Testing Description</Text>
//           </View> */}
//           {/* 👥 Viewers Modal */}
//           <Modal
//             visible={isViewerModalVisible}
//             transparent
//             animationType="slide"
//             onRequestClose={() => setViewerModalVisible(false)}
//           >
//             <TouchableWithoutFeedback onPress={() => setViewerModalVisible(false)}>
//               <View style={styles.modalBackdrop}>
//                 <View style={styles.modalContainer}>
//                   <Text style={styles.modalTitle}>Viewers</Text>
//                   <FlatList
//                     data={viewers}
//                     keyExtractor={(item, index) => `${item.viewerId}-${index}`}
//                     renderItem={({ item }) => (
//                       <View style={styles.viewerRow}>
//                         <Image
//                           source={
//                             item.userProfilePic
//                               ? { uri: item.userProfilePic }
//                               : Images.profile3d
//                           }
//                           style={styles.viewerPic}
//                         />
//                         <Text style={styles.viewerName}>{item.viewerName}</Text>
//                       </View>
//                     )}
//                   />
//                 </View>
//               </View>
//             </TouchableWithoutFeedback>
//           </Modal>
//         </>
//       ) : (
//         <View style={{ flex: 1, backgroundColor: 'black' }} />
//       )}
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   userInfo: {
//     position: 'absolute',
//     top: 16,
//     paddingHorizontal: 16,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: "space-between",
//     width: '100%',
//     zIndex: 99,
//   },
//   profilePic: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     borderColor: 'white',
//     borderWidth: 1,
//     marginTop: 20,
//   },
//   nameAndTime: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginLeft: 10,
//   },
//   userName: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//     marginRight: 8,
//   },
//   timeText: {
//     color: 'lightgray',
//     fontSize: 12,
//   },
//   descriptionOverlay: {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     paddingVertical: 8,
//     paddingHorizontal: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//     justifyContent: 'center',
//     width: '100%',
//     height: '10%',
//   },
//   descriptionText: {
//     color: 'white',
//     fontSize: 15,
//     fontStyle: 'italic',
//     textAlign: 'center',
//   },
//   viewCountBadge: {
//     position: 'absolute',
//     bottom: 70,
//     right: 20,
//     padding: 6,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     padding: 6,
//     borderRadius: 12,
//     flexDirection: 'row',
//     alignItems: "center",
//     gap: 10,
//   },
//   viewCountText: {
//     color: 'white',
//     fontSize: 16,
//   },

//   likeCountBadge: {
//     position: 'absolute',
//     bottom: 70,
//     right: 70,
//     padding: 6,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     padding: 6,
//     borderRadius: 12,
//     flexDirection: 'row',
//     alignItems: "center",
//     gap: 10
//   },
//   modalBackdrop: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.7)',
//     justifyContent: 'flex-end',
//     width: '100%',
//     height: "100%"
//   },
//   modalContainer: {
//     backgroundColor: 'white',
//     borderTopRightRadius: 12,
//     borderTopLeftRadius: 12,
//     padding: 16,
//     maxHeight: '80%',
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 12,
//   },
//   viewerRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   viewerPic: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     marginRight: 12,
//   },
//   viewerName: {
//     fontSize: 16,
//     color: '#333',
//   },
//   closeBtn: {
//     marginTop: 10,
//     backgroundColor: 'black',
//     paddingVertical: 10,
//     borderRadius: 8,
//   },
// });

// export default Status;

import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useRoute } from '@react-navigation/native';

const Status = () => {
  const route = useRoute();
  const { storyMedia } = route.params;
  console.log(storyMedia, 'Story Media');
  return (
    <View>
      <Text>Status</Text>
      {storyMedia.map(e => {
        return (
          <>
            <Text>{e.category}</Text>
            <Text>{e.description}</Text>
            <Text>{e.storyId}</Text>
            <Text>{e.viewCount}</Text>
            <Text>{e.createdOn}</Text>
          </>
        );
      })}
    </View>
  );
};

export default Status;
const styles = StyleSheet.create({});
