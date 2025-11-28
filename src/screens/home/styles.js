import { StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

export default StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: responsiveHeight(1),
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
    marginTop: responsiveHeight(1),
  },
  profileImageContainer: {
    width: responsiveWidth(13),
    height: responsiveHeight(7),
    borderWidth: responsiveWidth(0.5),
    borderRadius: responsiveWidth(3),
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(3),
  },
  ratingContainer: {
    width: responsiveWidth(9),
    height: responsiveHeight(2.4),
    borderRadius: responsiveWidth(2),
    borderWidth: 1,
    backgroundColor: '#000000',
    position: 'absolute',
    top: responsiveHeight(6),
    left: responsiveWidth(2),
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: '#ffffff',
    fontSize: responsiveFontSize(1.4),
    fontWeight: '800',
    marginLeft: responsiveWidth(0.2),
  },
  starIcon: {
    width: responsiveWidth(3),
    height: responsiveHeight(1.8),
    marginLeft: responsiveWidth(1),
  },
  userInfoContainer: {
    width: responsiveWidth(43),
    marginLeft: responsiveWidth(2),
  },
  userName: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    letterSpacing: 0.5,
    textAlign: 'left',
  },
  postHeading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    width: 20,
    height: 20,
  },
  sponsoredContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sponsoredText: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(1.5),
  },
  postInfoContainer: {
    flexDirection: 'row',
    width: responsiveWidth(32),
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  elapsedTime: {
    fontWeight: '600',
    fontSize: responsiveFontSize(2),
  },
  privacyIconContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(3),
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  privacyIcon: {
    width: '90%',
    height: '90%',
  },
  followersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  followersText: {
    fontWeight: '600',
    fontSize: responsiveFontSize(2),
    marginRight: responsiveWidth(1),
  },
  followersIcon: {
    width: responsiveWidth(4.8),
    height: responsiveHeight(3.2),
  },
  mediaContainer: {
    marginTop: responsiveHeight(2),
  },
  imageCountContainer: {
    position: 'absolute',
    top: responsiveHeight(1),
    right: responsiveWidth(2),
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(1),
  },
  imageCountText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
    fontWeight: 'bold',
  },
  slide: {
    width: responsiveWidth(100),
  },
  mediaWrapper: {
    width: '100%',
    height: '100%',
  },
  media: {
    width: '100%',
    height: '100%',
  },
  emptyContainer: {
    height: responsiveHeight(20),
    backgroundColor: '#f0f0f0',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: responsiveHeight(1),
  },
  dot: {
    width: responsiveWidth(2),
    height: responsiveWidth(2),
    borderRadius: responsiveWidth(1),
    marginHorizontal: responsiveWidth(1),
  },
  activeDot: {
    backgroundColor: '#007AFF',
  },
  inactiveDot: {
    backgroundColor: '#ccc',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(1),
  },
  actionSection: {
    alignItems: 'center',
  },
  actionText: {
    textAlign: 'center',
    fontWeight: '500',
    fontSize: responsiveFontSize(1.4),
    marginBottom: responsiveHeight(0.5),
  },
  actionButton: {
    width: responsiveWidth(28),
    height: responsiveHeight(4.5),
    borderWidth: 1,
    borderRadius: responsiveWidth(2),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: responsiveWidth(6.5),
    height: responsiveHeight(3.5),
    marginRight: responsiveWidth(1),
  },
  actionIcon: {
    width: '100%',
    height: '100%',
  },
  actionButtonText: {
    fontSize: responsiveFontSize(1.9),
    fontWeight: '500',
  },
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: responsiveHeight(70),
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    padding: responsiveWidth(4),
  },
  modalProfileImage: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(8),
    borderWidth: responsiveWidth(0.3),
    borderColor: 'black',
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(2),
    marginRight: responsiveWidth(2),
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: responsiveWidth(2),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
  },
  commentsSection: {
    flex: 1,
    marginTop: responsiveHeight(1),
  },
  commentsScrollView: {
    maxHeight: responsiveHeight(50),
  },
  commentItem: {
    paddingVertical: responsiveHeight(1),
  },
  commentText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  noCommentsText: {
    fontSize: responsiveFontSize(1.8),
    textAlign: 'center',
  },
  modalContainerImage: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: responsiveHeight(2),
    right: responsiveWidth(2),
    zIndex: 1,
  },
  closeButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
  },
  fullScreenMedia: {
    width: '100%',
    height: '100%',
  },
  imageViewer: {
    width: '100%',
    height: '100%',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: responsiveHeight(1),
  },
});
