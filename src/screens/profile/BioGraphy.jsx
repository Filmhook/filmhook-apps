import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Feather } from '@react-native-vector-icons/feather';
import privateAPI from '../../../api/privateAPI';
import { getUserId } from '../../../../src/utils/utils';

export default function Biography({ userId }) {
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState('');
  const [livingPlace, setlivingPlace] = useState('');
  const [district, setDistrict] = useState('');
  const [editablestate, setEditablestate] = useState('');
  const [isEditingLiving, setIsEditingLiving] = useState(false);
  const [workExperience, setWorkExperience] = useState('');
  const [workSchedule, setWorkSchedule] = useState('N/A');
  const [selectedDate, setSelectedDate] = useState(null);
  const [userType, setUserType] = useState('');
  const [ownerId, setOwnerId] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await privateAPI.get(`user/getUserByUserId?userId=${userId}`);
        const loginId = await getUserId();
        const user = response.data.data;
        loginId == userId ? setOwnerId(true) : setOwnerId(false);
        if (user.userType) setUserType(user.userType);
        setSelectedDate(user.dob || '');
        setGender(user.gender || '');
        setCountry(user.birthPlace || '');
        setlivingPlace(user.livingPlace || '');
        setDistrict(user.district || '');
        setWorkExperience(user.experience);
        setWorkSchedule(user.bookingAvailableDate);
      } catch (error) {
        console.log('Error', 'usertype not get from AsyncStorage');
      }
    };
    fetchData();
  }, []);

  const handleUpdatestate = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');

      const url = 'user/updateBiographyDetails';

      const requestBody = {
        userId: userId,
        livingPlace: editablestate,
      };

      console.log('Request Body:', requestBody);

      const response = await privateAPI.put(url, requestBody);

      console.log('Response:', response.data);

      if (response.data?.status === 1) {
        setlivingPlace(editablestate);
        setIsEditingLiving(false);
        Alert.alert('Success', 'Living Place updated successfully');
      } else {
        Alert.alert('Error', response.data?.message || 'Failed to update Living Place');
      }
    } catch (error) {
      console.error('Error updating living place:', error);
      Alert.alert('Error', 'Failed to update Living Place');
    }
  };

  const formatDate = dateString => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = `0${date.getDate()}`.slice(-2);
    const month = `0${date.getMonth() + 1}`.slice(-2);
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const bio = () => {
    const handleVerificationAlert = () => {
      Alert.alert(
        'Get Verified',
        'You want to change your profile as an Industry user.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'OK', onPress: () => navigation.navigate('IndustryUpdateOne', { userId }) },
        ],
        { cancelable: false },
      );
    };

    if (userType === 'Industry User') {
      return (
        <>
          <InfoItem
            title="Work Experience"
            icon={require('../../../Assets/Userprofile_And_Fonts/update/ExperienceNew.png')}
            label={workExperience}
          />
          <InfoItem
            title="Schedule"
            icon={require('../../../Assets/Userprofile_And_Fonts/update/BookingNew.png')}
            label={workSchedule}
          />
        </>
      );
    } else if (userType === 'Public User' && ownerId) {
      return (
        <View style={{ alignItems: 'flex-end', paddingRight: 10 }}>
          <TouchableOpacity style={styles.verificationBox} onPress={handleVerificationAlert}>
            <View style={styles.verificationTextContainer}>
              <Text style={styles.verificationText}>Get Verified as {'\n'} Industry User</Text>
            </View>
          </TouchableOpacity>
        </View>
      );
    }
    return null;
  };
  return (
    <View style={styles.container}>
      <View>
        <InfoItem
          title="Date of Birth"
          icon={require('../../../Assets/Userprofile_And_Fonts/update/Dob_IconNew.png')}
          label={selectedDate}
        />
        <InfoItem
          title="Gender"
          icon={require('../../../Assets/Userprofile_And_Fonts/update/Gender_IconNew.png')}
          label={gender}
        />
        <InfoItem
          title="Birth Place"
          icon={require('../../../Assets/Userprofile_And_Fonts/update/BirthPlaceNew.png')}
          label={country}
        />
        <InfoItem
          title="Living Place"
          icon={require('../../../Assets/Userprofile_And_Fonts/update/LivingPlaceNew.png')}
          label={livingPlace}
          editable={isEditingLiving}
          inputValue={editablestate}
          onChangeText={setEditablestate}
          onEditPress={
            isEditingLiving
              ? handleUpdatestate
              : () => {
                  setIsEditingLiving(true);
                  setEditablestate(livingPlace);
                }
          }
          showEditIcon={ownerId}
        />

        <InfoItem
          title="Country"
          icon={require('../../../Assets/Userprofile_And_Fonts/update/hometown_iconNew.png')}
          label={district}
        />

        {bio()}
      </View>
    </View>
  );
}
const InfoItem = ({
  icon,
  label,
  title,
  editable,
  inputValue,
  onChangeText,
  onEditPress,
  showEditIcon,
}) => (
  <View style={styles.infoItemRow}>
    {/* Left: Icon + Title */}
    <View style={styles.titleBox}>
      <View style={styles.iconAndTitleRow}>
        <FastImage source={icon} style={styles.icon} resizeMode={FastImage.resizeMode.contain} />
        <Text style={styles.itemTitle}>{title}</Text>
      </View>
    </View>

    {/* Right: Input or Label */}
    <View style={styles.innerShadowBox}>
      {editable ? (
        <View style={styles.editableRow}>
          <TextInput
            value={inputValue}
            onChangeText={onChangeText}
            style={styles.inputField}
            placeholder="Enter living place..."
            placeholderTextColor="black"
          />
          {showEditIcon && (
            <TouchableOpacity onPress={onEditPress} style={styles.editIconWrapper}>
              <Feather name="check" size={18} color="green" />
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.editableRow}>
          <Text style={styles.labelText}>{label}</Text>
          {showEditIcon && (
            <TouchableOpacity onPress={onEditPress} style={styles.editIconWrapper}>
              <Feather name="edit-2" size={18} color="#007BFF" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  </View>
);
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: responsiveWidth(2.5),
  },
  bioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  bioTitleText: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    fontFamily: 'Cochin',
    textDecorationLine: 'underline',
  },
  infoItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(1.2),
  },
  titleBox: {
    width: responsiveWidth(38),
    justifyContent: 'center',
  },
  iconAndTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: responsiveWidth(1.5),
  },
  icon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
  },
  itemTitle: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    color: 'black',
  },
  editableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editIconWrapper: {
    marginLeft: responsiveWidth(2),
  },
  innerShadowBox: {
    width: responsiveWidth(55),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
    borderRadius: 10,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  labelText: {
    color: 'black',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
  },
  inputField: {
    width: responsiveWidth(40),
    height: responsiveHeight(2.6),
    marginLeft: responsiveWidth(1),
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    borderColor: '#aaa',
    color: 'black',
    paddingVertical: 2,
    textAlignVertical: 'center',
  },
  updateButton: {
    marginTop: responsiveHeight(1),
    backgroundColor: '#007BFF',
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(4),
    borderRadius: 6,
    alignSelf: 'flex-end',
  },
  updateButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
  },
  verificationBox: {
    width: responsiveWidth(54),
  },
  verificationTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.3),
    borderRadius: 10,
    backgroundColor: '#fff',
    columnGap: responsiveWidth(5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  verificationText: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '500',
    textAlign: 'center',
  },
});
