import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';


export default function Biography({ userId }) {
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState('');
  const [birthPlace, setBirthPlace] = useState('');
  const [livingPlace, setlivingPlace] = useState('');
  const [district, setDistrict] = useState('');
  const [editablestate, setEditablestate] = useState('');
  const [isEditingLiving, setIsEditingLiving] = useState(false);
  const [workExperience, setWorkExperience] = useState('');
  const [workSchedule, setWorkSchedule] = useState('N/A');
  const [selectedDate, setSelectedDate] = useState(null);
  const [userType, setUserType] = useState('');
  const [ownerId, setOwnerId] = useState(false);
  const [filmHookCode, setfilmHookCode] = useState("")
  const [email, setemail] = useState('')
  const [phoneNumber, setphoneNumber] = useState('')
  console.log("phoneNumber", phoneNumber)
  const [createdOn, setcreatedOn] = useState('')
  const navigation = useNavigation();
  const theme = useContext(ThemeContext);
  const [countryCode, setCountryCode] = useState('');
  const formatDate = (dateString) => {
    if (!dateString) return '';

    const date = new Date(dateString);

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        const loginId = await getUserId();
        const response = await privateAPI.get(`user/getUserByUserId?userId=${userId}`);
        const user = response.data.data;
        console.log("dataaaa================", user);
        loginId === userId ? setOwnerId(true) : setOwnerId(false);
        if (user.userType) setUserType(user.userType);
        setSelectedDate(user.dob || '');
        setGender(user.gender || '');
        setCountry(user.country || '');
        setBirthPlace(user.birthPlace || '');
        setlivingPlace(user.livingPlace || '');
        setDistrict(user.district || '');
        setWorkExperience(user.experience || "");
        setWorkSchedule(user.bookingAvailableDate || '');
        setfilmHookCode(user.filmHookCode || '');
        setemail(user.email || '');
        setphoneNumber(user.phoneNumber || '');
        setcreatedOn(formatDate(user.createdOn) || '');
        setCountryCode(user.countryCode || '');
      } catch (error) {
        console.log('Error', 'usertype not get from AsyncStorage');
      }
    };
    fetchData();
  }, [userId]);


  const handleUpdatestate = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const url = 'user/updateBiographyDetails';
      const requestBody = {
        userId: userId,
        livingPlace: editablestate,
      };
      const response = await privateAPI.put(url, requestBody);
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

  const bio = () => {
    const handleVerificationAlert = () => {
      Alert.alert(
        'Get Verified',
        'You want to change your profile as an Industry user.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'OK', onPress: () => navigation.navigate('SignUpRoot', {
              screen: 'SignUpFour',
              params: {
                userId,
                fromInsideApp: true,
              },
            })
          },
        ],
        { cancelable: false },
      );
    };

    if (userType === 'Industry User') {
      return (
        <>
          <InfoItem
            title="Work Experience"
            icon={Images.ExperienceNew}
            label={workExperience}
            theme={theme}
          />
          <InfoItem
            title="Schedule"
            icon={Images.BookingNew}
            label={workSchedule}
            theme={theme}
          />
        </>
      );
    } else if (userType === 'Public User' && ownerId) {
      return (
        <View style={styles.verificationButton}>
          <TouchableOpacity style={styles.verificationBox} onPress={handleVerificationAlert}>
            <View style={styles.verificationTextContainer}>
              <Text style={styles.verificationText}>Get Verified as Industry User</Text>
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
          icon={Images.Dob_IconNew}
          label={selectedDate}
          theme={theme}

        />
        <InfoItem
          title="Gender"
          icon={Images.Gender_IconNew}
          label={gender}
          theme={theme}

        />


        {/*  <InfoItem
          theme={theme}
          title="Living Place"
          icon={Images.LivingPlaceNew}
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
        /> */}

        <InfoItem
          title="City & Country"
          icon={Images.hometown_iconNew}
          label={country}
          theme={theme}

        />
        <InfoItem
          title="Filmhook ID"
          icon={Images.Fh_Id_Icon_2026}
          label={filmHookCode}
          theme={theme}
        />

        {ownerId && (
          <>
            <InfoItem
              title="Email ID"
              label={email}
              theme={theme}
              showEditIcon={true}
              icon={Images.Fh_Email_Icon_2026}
              onEditPress={() =>
                navigation.navigate('EditEmailScreen', {
                  type: 'email',
                  value: email,
                })
              }
            />

            <InfoItem
              title="Mobile Number"
              label={`${countryCode || ''} ${phoneNumber || ''}`}
              theme={theme}
              icon={Images.Fh_Call_Icon_2026}
              showEditIcon={true}
              onEditPress={() =>
                navigation.navigate('EditEmailScreen', {
                  type: 'phone',
                  value: phoneNumber,
                  countryCode: countryCode,
                })
              }
            />
          </>
        )}
        <InfoItem
          title="Join On"
          icon={Images.Fh_JoinOn_Icon_2026}
          label={createdOn}
          theme={theme}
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
  theme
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
    <View style={[styles.innerShadowBox, { backgroundColor: theme.backgroundColorSecondary }]}>
      {editable ? (
        <View style={styles.editableRow} themed={false}>
          <TextInput
            value={inputValue}
            onChangeText={onChangeText}
            style={styles.inputField}
            placeholder="Enter living place..."
            placeholderTextColor="gray"
          />
          {showEditIcon && (
            <TouchableOpacity onPress={onEditPress} style={styles.editIconWrapper}>
              <Feather name="check" size={18} color="green" />
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.editableRow} themed={false}>
          <Text style={styles.labelText}>{label}</Text>
          {showEditIcon && (
            <TouchableOpacity onPress={onEditPress} style={styles.editIconWrapper}>
              <Feather name="edit-2" size={18} color="#007BFF" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  </View >
);

const styles = StyleSheet.create({
  verificationButton: {
    alignItems: 'flex-end',
    paddingRight: 10,

  },
  container: {
    flex: 1,
    padding: responsiveWidth(2.5),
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
  },
  editableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editIconWrapper: {
    // marginLeft: responsiveWidth(2),
  },
  innerShadowBox: {
    width: responsiveWidth(55),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  labelText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    width: "90%"
  },
  inputField: {
    width: responsiveWidth(40),
    height: responsiveHeight(2.6),
    marginLeft: responsiveWidth(1),
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    borderColor: '#aaa',
    paddingVertical: 2,
    textAlignVertical: 'center',
  },

  verificationBox: {
    width: responsiveWidth(54),
    bottom: 5
  },
  verificationTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(1),
    borderRadius: 10,
    columnGap: responsiveWidth(5),
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.2,
    // shadowRadius: 3,
    // elevation: 4,
    // borderWidth:2
  },
  verificationText: {
    color: '#00A2E8',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    textAlign: 'center',
    textDecorationLine: 'underline'
  },
});