import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from '@react-native-vector-icons/feather';
import { useContext, useEffect, useState } from 'react';
import { Alert, Image, StyleSheet } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import PublicAPI from '../../api/publicAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';
export default function Education({ userId }) {
  const [expanded, setExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [school, setSchool] = useState('');
  const [collage, setCollege] = useState('');
  const [qualification, setQualification] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const theme = useContext(ThemeContext);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  useEffect(() => {
    const fetchData = async () => {
      const ownId = await getUserId();
      setOwnerId(ownId);

      try {
        const userIdString = userId.toString();
        const response = await privateAPI.get(
          `user/getUserByUserId?userId=${userIdString}`
        );

        setSchool(response.data.data.schoolName ?? '');
        setCollege(response.data.data.collegeName ?? '');
        setQualification(response.data.data.qualification ?? '');
      } catch (error) {
        console.log('Error fetching user data:', error);
      }
    };

    fetchData();
  }, [userId]);


  const handleSave = async () => {
    try {
      const jwt = await AsyncStorage.getItem('jwt');
      const userId = await AsyncStorage.getItem('userId');
      const userIdString = userId.toString();
      const response = await PublicAPI.put(
        `/user/updateEducationInfo`,
        {
          userId: userIdString,
          schoolName: school,
          collegeName: collage,
          qualification: qualification,
        },
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        },
      );
      console.log('data saved successfully', response.data);
      Alert.alert('Success', 'Update Successfully');
      setIsEditing(false);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <KeyboardAwareScrollView
      style={style.container}
      contentContainerStyle={style.contentContainer}
      enableOnAndroid={true}
      enableAutomaticScroll={true}
      keyboardOpeningTime={0}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={[style.bio_title, { backgroundColor: theme.backgroundColorSecondary }]}>
        <TouchableOpacity style={style.bio_title_touchable} onPress={toggleExpanded}>
          <View style={[globals.fdRow, globals.align_center, { gap: 10 }]} themed={false}>
            <Image
              source={Images.Education}
              style={{ width: 20, height: 20, resizeMode: 'contain' }}
            />
            <Text style={style.bio_title_text}>EDUCATION</Text>
          </View>
          <Feather
            name={expanded ? "chevron-up" : "chevron-down"}
            size={22}
            color={theme.color}
            style={style.downArrow}
          />
        </TouchableOpacity>
      </View>

      {expanded && (
        <View>
          {userId === ownerId && (
            <View style={{ alignSelf: 'flex-end' }}>
              {isEditing ? null : (
                <TouchableOpacity onPress={() => setIsEditing(true)}>
                  <Text style={style.editButton}>Edit</Text>
                </TouchableOpacity>
              )}

              {isEditing && (
                <TouchableOpacity onPress={handleSave}>
                  <Text style={style.editButton}>Save</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      )}
      {expanded && (
        <View style={globals.flex_1}>
          <View style={style.row}>
            <View style={style.leftLabel}>
              <Text style={style.labelText}>School</Text>
            </View>
            <View style={[style.rightBox, { backgroundColor: theme.backgroundColorSecondary }]}>
              {isEditing ? (
                <TextInput
                  style={style.inputText}
                  placeholderTextColor="gray"
                  value={school}
                  onChangeText={setSchool}
                  placeholder="Enter School Name"
                />
              ) : (
                <Text style={style.displayText}>{school}</Text>
              )}
            </View>
          </View>
          <View style={style.row}>
            <View style={style.leftLabel}>
              <Text style={style.labelText}>College</Text>
            </View>
            <View style={[style.rightBox, { backgroundColor: theme.backgroundColorSecondary }]}>
              {isEditing ? (
                <TextInput
                  style={style.inputText}
                  placeholderTextColor="gray"
                  value={collage}
                  onChangeText={setCollege}
                  placeholder="Enter College Name"
                />
              ) : (
                <Text style={style.displayText}>{collage}</Text>
              )}
            </View>
          </View>
          <View style={style.row}>
            <View style={style.leftLabel}>
              <Text style={style.labelText}>Graduated</Text>
            </View>
            <View style={[style.rightBox, { backgroundColor: theme.backgroundColorSecondary }]}>
              {isEditing ? (
                <TextInput
                  style={style.inputText}
                  placeholderTextColor="gray"
                  value={qualification}
                  onChangeText={setQualification}
                  placeholder="Enter Graduated Name"
                />
              ) : (
                <Text style={style.displayText}>{qualification}</Text>
              )}
            </View>
          </View>
        </View>
      )}
    </KeyboardAwareScrollView>
  );
}

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  editButton: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    marginBottom: 10,
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    padding: responsiveWidth(2),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
  },
  bio_title_touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },

  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
  },

  downArrow: {
    width: 20,
    height: 20,
    right: 2
  },
  row: {
    flexDirection: 'row',
    marginBottom: responsiveHeight(0.5),
    justifyContent: 'flex-end',
    padding: 8,
  },
  leftLabel: {
    width: responsiveWidth(35),
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 10,
  },
  labelText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '800',
  },
  rightBox: {
    width: responsiveWidth(63),
    height: responsiveHeight(5),
    justifyContent: 'center',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.3),
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  inputText: {
    width: responsiveWidth(60),
    height: responsiveHeight(5),
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  displayText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
});