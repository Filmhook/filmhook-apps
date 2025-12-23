import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import PublicAPI from '../../api/publicAPI';
import { Images } from '../../constants/assetsImports';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import FontAwesome from '@react-native-vector-icons/fontawesome';
export default function Education({ userId }) {
  console.log(userId, "routed params userid")
  const [expanded, setExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [school, setSchool] = useState();
  const [collage, setCollege] = useState();
  const [qualification, setQualification] = useState();
  const [ownerId, setOwnerId] = useState();

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  useEffect(() => {
    const fetchData = async () => {
      const ownId = await AsyncStorage.getItem('userId');
      setOwnerId(ownId);
      try {
        const userIdString = userId.toString();
        const response = await privateAPI.get(`user/getUserByUserId?userId=${userIdString}`, {});
        setSchool(response.data.data.schoolName);
        setCollege(response.data.data.collegeName);
        setQualification(response.data.data.qualification);
      } catch (error) {
        console.log('Error fetching user data:', error);
        if (error.response) {
          console.log('Response status:', error.response.status);
        }
      }
    };

    fetchData();
  });

  const handleSave = async () => {
    try {
      const jwt = await AsyncStorage.getItem('jwt');
      const userId = await AsyncStorage.getItem('userId');
      const userIdString = userId.toString();

      console.log('save', userId);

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
      // extraHeight={20}
      // extraScrollHeight={20}
      keyboardOpeningTime={0}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={style.bio_title}>
        <TouchableOpacity style={style.bio_title_touchable} onPress={toggleExpanded}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FontAwesome name="graduation-cap" size={18} color="black" style={{ marginRight: 5 }} />
            <Text style={style.bio_title_text}>EDUCATION</Text>
          </View>
          <View style={style.downArrowContainer}>
            <Image
              source={Images.down_arrow}
              style={[style.downArrow, expanded ? null : { transform: [{ rotate: '-90deg' }] }]}
            />
          </View>
        </TouchableOpacity>
      </View>

      {expanded && (
        <View>
          {userId == ownerId && (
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
        <View style={{ flex: 1 }}>
          <View style={style.row}>
            <View style={style.leftLabel}>
              <Text style={style.labelText}>School</Text>
            </View>
            <View style={style.rightBox}>
              {isEditing ? (
                <TextInput
                  style={style.inputText}
                  placeholderTextColor={'black'}
                  value={school}
                  onChangeText={setSchool}
                  placeholder="Enter Name"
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
            <View style={style.rightBox}>
              {isEditing ? (
                <TextInput
                  style={style.inputText}
                  placeholderTextColor={'black'}
                  value={collage}
                  onChangeText={setCollege}
                  placeholder="Enter Name"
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
            <View style={style.rightBox}>
              {isEditing ? (
                <TextInput
                  style={style.inputText}
                  placeholderTextColor={'black'}
                  value={qualification}
                  onChangeText={setQualification}
                  placeholder="Enter Name"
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
    // paddingBottom: 20,
  },
  headder_text: {
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    color: '#323232',
    marginLeft: responsiveWidth(2),
    fontFamily: 'Times New Roman',
    textDecorationLine: 'underline',
  },

  editButton: {
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    fontWeight: 'bold',
    marginBottom: 10,
    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
  },
  bio_title: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#d3d3d3',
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
  leftIconAndText: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    marginRight: responsiveWidth(2),
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 18,
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    right: 2,
    marginLeft: 5
  },
  downArrowContainer: {
    width: responsiveWidth(6),
    height: responsiveHeight(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  downArrow: {
    width: 20,
    height: 20,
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
    color: 'black',
  },
  rightBox: {
    width: responsiveWidth(63),
    height: responsiveHeight(5),
    justifyContent: 'center',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.3),
    borderRadius: 10,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  inputText: {
    width: responsiveWidth(60),
    height: responsiveHeight(5),
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  displayText: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
});
