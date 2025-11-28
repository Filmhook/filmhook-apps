import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Images } from '../../../../src/constants/assetsImports';
import { getUserId } from '../../../../src/utils/utils';
import privateAPI from '../../../api/privateAPI';
import { Octicons } from '@react-native-vector-icons/octicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');
const { height: screenHeight } = Dimensions.get('window');

const PostActions = ({
  visible,
  handle_seemoreicon,
  pinPost,
  pinTrigger,
  reportPost,
  postId,
  closeDropdown,
  ownPost,
  pinStatus,
  postErrorStatus,
  onPostUnpinned,
  handlePinTrigger,
  showSaveToWatchlist, // NEW PROP
  onSaveToWatchlist, // NEW PROP
  isInWatchlist = false, // NEW PROP
  selectedUsers,
  postFileId,
  media,
  postDescription,
  postidud,
}) => {
  const [iconPosition, setIconPosition] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState([]);
  const [customReason, setCustomReason] = useState('');
  const [subjectText, setSubjectText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postData, setPostData] = useState([]);
  const [deletePostLoading, setDeletePostLoading] = useState(false);
  const [loginId, setLoginId] = useState(null);
  const [agreementModalVisible, setAgreementModalVisible] = useState(false);
  const [reportSuccessModalVisible, setReportSuccessModalVisible] = useState(false);
  const navigation = useNavigation('');

  useEffect(() => {
    if (handlePinTrigger) {
      // console.log('PostAction Sending pinTrigger to parent:', pinTrigger, 'for postId:', postId);
      handlePinTrigger(pinTrigger, postId);
    }
  }, [pinTrigger, postId, handlePinTrigger]);

  useEffect(() => {
    const fetchUserId = async () => {
      try {
        const userId = await getUserId();
        setLoginId(userId);
      } catch (error) {
        console.error('Error fetching user ID:', error);
      }
    };
    fetchUserId();
  }, []);

  const predefinedReasons = [
    'Spam or irrelevant promotions',
    'Abusive language, hate speech, or bullying',
    'Sexual or explicit content',
    'False information or scams',
    'Violence, threats, or dangerous content',
    'Harassment or targeting individuals',
    'Copyright infringement',
    'Impersonation or fake identity',
    'Illegal content (e.g. drugs, weapons)',
    'Problem involving someone under 18',
    'Other - Any other reason not listed above',
  ];

  const iconRef = useRef(null);

  const handleIconPress = () => {
    iconRef.current?.measure((x, y, width, height, pageX, pageY) => {
      setIconPosition({
        x: pageX,
        y: pageY,
        width,
        height,
      });
      handle_seemoreicon();
    });
  };

  const getDropdownStyle = () => {
    const dropdownWidth = 140;
    const dropdownHeight = 100;

    let left = iconPosition.x - dropdownWidth + 15;
    let top = iconPosition.y - 20;

    if (left < 10) {
      left = iconPosition.x + iconPosition.width + 5;
    }

    if (top + dropdownHeight > screenHeight - 50) {
      top = screenHeight - dropdownHeight - 50;
    }

    if (top < 50) {
      top = 50;
    }

    return {
      position: 'absolute',
      left,
      top,
      width: dropdownWidth,
      backgroundColor: '#2a2a2a',
      borderRadius: 8,
      paddingVertical: 8,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    };
  };

  const handleReasonToggle = reason => {
    setSelectedReasons(prevReasons => {
      const isSelected = prevReasons.includes(reason);
      if (isSelected) {
        const newReasons = prevReasons.filter(r => r !== reason);
        if (reason === 'Other - Any other reason not listed above') {
          setCustomReason('');
        }
        return newReasons;
      } else {
        return [...prevReasons, reason];
      }
    });
  };

  const handleReportSubmit = async () => {
    if (selectedReasons.length === 0) {
      Alert.alert('Error', 'Please select at least one reason for reporting this post.');
      return;
    }

    if (!subjectText.trim() || !customReason.trim()) {
      Alert.alert('Error', 'Please fill in both the subject and description fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const reasonsString = selectedReasons.join('; ');
      const subject = subjectText.trim();
      const description = customReason.trim();

      const reportData = {
        postId,
        reasons: reasonsString,
        subject: subject,
        description: description,
        userId: loginId,
      };

      await reportPost(postId, reasonsString, subject);
      setSelectedReasons([]);
      setCustomReason('');
      setSubjectText('');
      setReportModalVisible(false);
      if (!postErrorStatus) {
        setReportSuccessModalVisible(true);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to report post. Please try again.');
      console.error('Report error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    setSubjectText(selectedReasons.join(', '));
  }, [selectedReasons]);

  const handleReportPress = () => {
    closeDropdown();
    setAgreementModalVisible(true);
  };

  const handleAgreementAccept = () => {
    setAgreementModalVisible(false);
    setReportModalVisible(true);
  };

  const handleAgreementCancel = () => {
    setAgreementModalVisible(false);
  };

  const handleReportCancel = () => {
    setSelectedReasons([]);
    setCustomReason('');
    setSubjectText('');
    setReportModalVisible(false);
  };

  const deletePost = async postId => {
    if (!loginId) {
      Alert.alert('Error', 'User ID not available. Please try again.');
      return;
    }
    setDeletePostLoading(true);
    const url = '/user/post/deletePostById';
    const body = {
      mediaFilesIds: [postId],
      userId: loginId,
    };

    try {
      const response = await privateAPI.post(url, body);
      setPostData(prevData => prevData.filter(post => post.id !== postId));
      setDeletePostLoading(false);
      closeDropdown();
      Alert.alert('Success', 'Post deleted successfully');
      console.log('Post deleted successfully:', response.data, 'userId', loginId, postId);
      if (typeof onPostDeleted === 'function') {
        onPostDeleted(postId);
      }
    } catch (error) {
      setDeletePostLoading(false);
      Alert.alert('Error', 'Failed to delete post');
      console.error('Error deleting post:', error.response ? error.response.data : error.message);
    }
  };

  const handleDeletePress = async () => {
    if (!loginId) {
      Alert.alert('Error', 'Please wait while we load your user information.');
      return;
    }

    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deletePost(postId),
        },
      ],
    );
  };

  return (
    <View>
      <TouchableOpacity ref={iconRef} onPress={handleIconPress} style={styles.iconMoreContainer}>
        <FastImage source={Images.see_morelight} style={styles.iconImage} resizeMode="contain" />
      </TouchableOpacity>

      <Modal animationType="fade" transparent visible={visible} onRequestClose={closeDropdown}>
        <Pressable style={styles.modalOverlay} onPress={closeDropdown}>
          <View style={getDropdownStyle()}>
            {ownPost ? (
              <TouchableOpacity
                style={styles.dropdownBtn}
                onPress={() =>
                  navigation.navigate('Postcontainer', {
                    postidud,
                    postFileId,
                    media,
                    postDescription,
                    selectedUsers,
                  })
                }
              >
                <Text style={styles.btnText}>Edit</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  const wasUnpinned = pinStatus === true;
                  pinPost(postId);
                  if (wasUnpinned && typeof onPostUnpinned === 'function') {
                    onPostUnpinned(postId);
                  }
                  closeDropdown();
                }}
                style={styles.dropdownBtn}
              >
                <Text style={styles.btnText}>{pinStatus === true ? 'Unpin Post' : 'Pin Post'}</Text>
              </TouchableOpacity>
            )}

            {showSaveToWatchlist && (
              <>
                <View style={styles.separator} />
                <TouchableOpacity
                  onPress={() => {
                    if (onSaveToWatchlist) {
                      onSaveToWatchlist(postId);
                    }
                    closeDropdown();
                  }}
                  style={styles.dropdownBtn}
                >
                  <Text style={styles.btnText}>
                    {isInWatchlist ? 'Remove from Watchlist' : 'Save to Watchlist'}
                  </Text>
                </TouchableOpacity>
              </>
            )}

            <View style={styles.separator} />

            {ownPost ? (
              <TouchableOpacity
                onPress={handleDeletePress}
                style={styles.dropdownBtn}
                disabled={deletePostLoading || !loginId}
              >
                <Text style={[styles.btnText, (deletePostLoading || !loginId) && { opacity: 0.5 }]}>
                  {deletePostLoading ? 'Deleting...' : 'Delete Post'}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={handleReportPress} style={styles.dropdownBtn}>
                <Text style={styles.btnText}>Report Post</Text>
              </TouchableOpacity>
            )}
          </View>
        </Pressable>
      </Modal>

      <Modal
        animationType="slide"
        transparent
        visible={agreementModalVisible}
        onRequestClose={handleAgreementCancel}
      >
        <View style={styles.agreementModalOverlay}>
          <View style={styles.agreementModalContainer}>
            <ScrollView style={styles.agreementScrollView} showsVerticalScrollIndicator={false}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                  gap: 10,
                }}
              >
                <Octicons name="report" size={30} color="red" />
                <Text style={styles.agreementModalTitle}>Report Content Agreement</Text>
              </View>

              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>FALSE & MALICIOUS REPORTING CONSEQUENCES</Text>
                <Text style={styles.sectionText}>
                  Reports proven to be false or made in bad faith may lead to action against the
                  reporting user.
                </Text>
                <Text style={styles.warningText}>
                  (Result in your Account Warning or Temporary & Permanently Suspension)
                </Text>
              </View>

              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>VALID REASON REQUIRED</Text>
                <Text style={styles.sectionText}>
                  A reported post can only be dismissed if there is no violation of community
                  guidelines or legal requirements. The moderator must document the reason for
                  dismissal.
                </Text>
              </View>

              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>MULTIPLE REPORTS</Text>
                <Text style={styles.sectionText}>
                  If multiple users report the same post but the investigation finds no breach, the
                  report can be dismissed with a record kept.
                </Text>
              </View>

              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>EVIDENCE REVIEW</Text>
                <Text style={styles.sectionText}>
                  All attached evidence (screenshots, links, timestamps) must be reviewed before
                  dismissal. Incomplete or irrelevant evidence justifies dismissal.
                </Text>
              </View>

              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>FINAL DECISION</Text>
                <Text style={styles.sectionText}>
                  Once dismissed, the same report cannot be reopened unless new evidence is
                  provided.
                </Text>
              </View>

              <View style={[styles.sectionContainer, { flexDirection: 'column' }]}>
                <Text style={styles.sectionTitle}>MODERATION PROCESS</Text>
                <Text style={styles.sectionText}>1.Reports are reviewed within 24-72 hours</Text>
                <Text style={styles.sectionText}>
                  2. You may or may not receive feedback on the outcome
                </Text>
                <Text style={styles.sectionText}>
                  3. In serious cases, legal or safety steps may be taken
                </Text>
              </View>

              <View style={[styles.sectionContainer, styles.finalSection]}>
                <Text style={styles.responsibilityTitle}>REPORT RESPONSIBLE</Text>
                <Text style={styles.responsibilityText}>
                  Report responsibly and only when necessary
                </Text>
              </View>

              <Text style={styles.agreementFooter}>
                By continuing, you acknowledge that you have read and agree to these terms.
              </Text>

              <View style={styles.agreementModalButtons}>
                <TouchableOpacity
                  onPress={handleAgreementCancel}
                  style={[styles.agreementModalBtn, styles.agreementCancelBtn]}
                >
                  <Text style={styles.agreementCancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleAgreementAccept}
                  style={[styles.agreementModalBtn, styles.agreementContinueBtn]}
                >
                  <Text style={styles.agreementContinueBtnText}>I Agree & Continue</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent
        visible={reportModalVisible}
        onRequestClose={handleReportCancel}
      >
        <View style={styles.reportModalOverlay}>
          <View style={styles.reportModalContainer}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <Octicons name="report" size={30} color="red" />
                <Text style={styles.reportModalTitle}>EMERGENCY SERVICE REPORT</Text>
              </View>
              <Text style={styles.reportModalImpMessage}>
                Your identity is protected when reporting. If there's an urgent threat, reach out to
                emergency services right away — act without waiting.
              </Text>
              <Text style={styles.reportModalTitle}>TELL US WHY YOU'RE REPORTING THIS</Text>
              <Text style={styles.reportModalSubtitle}>
                Please Select The Most Appropriate Reason For Your Report Subject:
              </Text>

              {predefinedReasons.map((reason, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.reasonOption,
                    selectedReasons.includes(reason) && styles.selectedReason,
                  ]}
                  onPress={() => handleReasonToggle(reason)}
                >
                  <View style={styles.checkboxContainer}>
                    <View
                      style={[
                        styles.checkbox,
                        selectedReasons.includes(reason) && styles.checkboxSelected,
                      ]}
                    >
                      {selectedReasons.includes(reason) && <Text style={styles.checkMark}>✓</Text>}
                    </View>
                    <Text
                      style={[
                        styles.reasonText,
                        selectedReasons.includes(reason) && styles.selectedReasonText,
                      ]}
                    >
                      {reason}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}

              {selectedReasons.length > 0 && (
                <>
                  <View style={styles.subjectContainer}>
                    <Text style={styles.subjectLabel}>Subject:</Text>
                    <TextInput
                      style={styles.subjectInput}
                      placeholder="Enter a brief subject for your report..."
                      placeholderTextColor="#999"
                      value={subjectText}
                      onChangeText={setSubjectText}
                      maxLength={100}
                    />
                  </View>

                  <View style={styles.customReasonContainer}>
                    <Text style={styles.customReasonLabel}>Briefly describe the issue:</Text>
                    <TextInput
                      style={styles.customReasonInput}
                      placeholder="Enter details about the issue..."
                      placeholderTextColor="#999"
                      value={customReason}
                      onChangeText={setCustomReason}
                      multiline
                      textAlignVertical="top"
                    />
                  </View>
                </>
              )}

              <Text style={styles.selectedCount}>
                {selectedReasons.length} reason{selectedReasons.length !== 1 ? 's' : ''} selected
              </Text>

              <View style={styles.reportModalButtons}>
                <TouchableOpacity
                  onPress={handleReportCancel}
                  style={[styles.reportModalBtn, styles.cancelBtn]}
                  disabled={isSubmitting}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleReportSubmit}
                  style={[styles.reportModalBtn, styles.submitBtn]}
                  disabled={
                    isSubmitting ||
                    selectedReasons.length === 0 ||
                    !customReason.trim() ||
                    !subjectText.trim()
                  }
                >
                  <Text
                    style={[
                      styles.submitBtnText,
                      (isSubmitting ||
                        selectedReasons.length === 0 ||
                        !customReason.trim() ||
                        !subjectText.trim()) &&
                        styles.disabledText,
                    ]}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Report'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        visible={reportSuccessModalVisible}
        onRequestClose={() => setReportSuccessModalVisible(false)}
      >
        <LinearGradient
          colors={['#6955CA', '#7B7EDD', '#82A1ED']}
          style={styles.fullscreenGradient}
        >
          <View style={styles.contentContainer}>
            <LinearGradient colors={['#3AB5FF', '#64DBFF']} style={styles.iconContainer}>
              <Text style={styles.checkmark}>✓</Text>
            </LinearGradient>
            <View style={{ width: '80%' }}>
              <Text style={styles.title}>Your message has been sent</Text>
              <Text style={styles.message}>
                We appreciate your valuable input. Report submitted successfully.Thank you for
                taking the time to share with us.
              </Text>
            </View>

            <LinearGradient colors={['#3AB5FF', '#64DBFF']} style={styles.closeButtonGradient}>
              <TouchableOpacity
                onPress={() => setReportSuccessModalVisible(false)}
                style={styles.closeButtonTouchable}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </LinearGradient>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  iconMoreContainer: {
    width: 20,
    height: 20,
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginRight: -5,
  },
  iconImage: {
    width: '100%',
    height: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  dropdownBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 4,
  },
  btnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 8,
  },
  reportModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  reportModalContainer: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
  },
  reportModalImpMessage: {
    color: 'red',
    fontSize: 20,
    lineHeight: 18,
    textAlign: 'left',
    marginBottom: 10,
  },
  reportModalTitle: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'left',
  },
  reportModalSubtitle: {
    color: '#000',
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'left',
  },
  reasonsList: {
    marginBottom: 15,
  },
  reasonOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#f7f7f7',
    borderWidth: 1,
    borderColor: '#555',
  },
  selectedReason: {
    backgroundColor: '#00a2e8',
    borderColor: '#00a2e8',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#666',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#fff',
    borderColor: '#fff',
  },
  checkMark: {
    color: 'green',
    fontSize: 14,
  },
  reasonText: {
    color: '#000',
    fontSize: 14,
    flex: 1,
  },
  selectedReasonText: {
    color: '#ffffff',
    fontWeight: '500',
  },
  // NEW STYLES FOR SUBJECT FIELD
  subjectContainer: {
    marginBottom: 15,
  },
  subjectLabel: {
    color: '#000',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  subjectInput: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    color: '#000',
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#555',
  },
  customReasonContainer: {
    marginBottom: 15,
  },
  customReasonLabel: {
    color: '#000',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  customReasonInput: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    color: '#000',
    fontSize: 14,
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#555',
  },
  characterCount: {
    color: '#999',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 5,
  },
  selectedCount: {
    color: '#666',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  reportModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  reportModalBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#666',
  },
  cancelBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '500',
  },
  submitBtn: {
    backgroundColor: '#00a2e8',
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledText: {
    color: '#fff',
  },
  agreementModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  agreementModalContainer: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    width: '100%',
  },
  agreementModalTitle: {
    color: '#000',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  agreementScrollView: {
    marginBottom: 16,
  },
  sectionContainer: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  finalSection: {
    borderBottomWidth: 0,
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#ff6b6b',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  sectionText: {
    color: '#000',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  warningText: {
    color: 'orange',
    fontSize: 12,
    fontStyle: 'italic',
    fontWeight: '600',
  },
  responsibilityTitle: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  responsibilityText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  agreementFooter: {
    color: 'green',
    fontSize: 13,
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: '500',
    fontStyle: 'italic',
  },
  agreementModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  agreementModalBtn: {
    flex: 1,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  agreementCancelBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#666',
  },
  agreementCancelBtnText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 30,
    paddingVertical: 12,
  },
  agreementContinueBtn: {
    backgroundColor: '#00a2e8',
  },
  agreementContinueBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 30,
    paddingVertical: 12,
  },
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    flex: 1,
    padding: 16,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  successIconContainer: {
    marginBottom: 24,
  },
  successIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    color: '#333333',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  successMessage: {
    color: '#666666',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 28,
    paddingHorizontal: 8,
  },
  successOkButton: {
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 8,
    minWidth: 100,
  },
  successOkButtonText: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  fullscreenGradient: {
    flex: 1,
    width,
    height,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    borderRadius: 100,
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#3AB5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
  checkmark: {
    fontSize: 44,
    color: 'white',
  },
  title: {
    fontWeight: '700',
    fontSize: 19,
    color: 'white',
    marginBottom: 6,
    textAlign: 'center',
  },
  message: {
    color: 'white',
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
  },
  closeButtonGradient: {
    borderRadius: 28,
  },
  closeButtonTouchable: {
    paddingHorizontal: 85,
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default PostActions;
