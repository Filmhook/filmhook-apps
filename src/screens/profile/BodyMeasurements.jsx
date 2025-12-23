import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  Appearance,
  Image,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View
} from 'react-native';
import RNPickerSelect from 'react-native-picker-select';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Images } from '../../constants/assetsImports';
import { getUserId } from '../../utils/utils';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import FontAwesome from '@react-native-vector-icons/fontawesome';
const InfoRow = ({ label, children }) => (
  <View
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
    }}
  >
    {/* Label */}
    <Text
      style={{
        width: responsiveWidth(30),
        fontSize: responsiveFontSize(1.8),
        color: 'black',
        fontWeight: 'bold',
        textAlign: 'center',
      }}
    >
      {label}
    </Text>
    <View>{children}</View>
  </View>
);

const BodyMeasurement = ({ userId }) => {
  const [expanded, setExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [skinTone, setSkinTone] = useState('');
  const [hairColor, setHairColor] = useState('');
  const [theme, setTheme] = useState(Appearance.getColorScheme());
  const [heightUnit, setHeightUnit] = useState('');
  const [weightUnit, setWeightUnit] = useState('');
  const [bust, setBust] = useState('');
  const [hip, setHip] = useState('');
  const [gender, setGender] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [biceps, setBiceps] = useState('');
  const [chestLabel, setChestLabel] = useState('CHEST');
  const [hipLabel, setHipLabel] = useState('BICEPS');
  const [ownerId, setOwnerId] = useState();

  const routedId = userId;
  useEffect(() => {
    const fetchOwnerId = async () => {
      const id = await getUserId();
      setOwnerId(id);
    };

    fetchOwnerId();
  }, []);

  // console.log(userId, "=====routedid====")
  // console.log(ownerId, "=====ownerId====");

  const isOthers = gender === 'Others';
  const toggleChestLabel = () => {
    setChestLabel(prev => (prev === 'CHEST' ? 'BUST' : 'CHEST'));
  };
  const toggleHipLabel = () => {
    setHipLabel(prev => (prev === 'HIP' ? 'BICEPS' : 'HIP'));
  };

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setTheme(colorScheme);
    });
    return () => {
      subscription.remove();
    };
  }, []);
  const toggleExpanded = () => {
    setExpanded(!expanded);
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!userId) {
          throw new Error('User ID not found in AsyncStorage');
        }
        const response = await privateAPI.get(`user/getUserByUserId?userId=${userId}`);
        const userData = response.data?.data;
        // console.log(userData, `for userId ${routedId}`)
        if (!userData) {
          throw new Error('User data is missing in the response');
        }
        setHeight(userData.height || '');
        setWeight(userData.weight || '');
        setSkinTone(userData.skinTone || '');
        setGender(userData.gender);
        setHairColor(userData.hairColor || '');
        setWaist(userData.waistSize || '');
        if (userData.gender === 'Female') {
          setBust(userData.bust || '');
          setHip(userData.hip || '');
        } else {
          setChest(userData.chestSize || '');
          setBiceps(userData.bicepsSize || '');
        }
        setHeightUnit(userData.heightUnit || '');
        setWeightUnit(userData.weightUnit || '');
      } catch (error) {
        let errorMessage = 'An unexpected error occurred while fetching user data.';
        if (error.response) {
          const status = error.response.status;
          const serverMessage = error.response.data?.message || '';
          errorMessage = `Request failed with status ${status}. ${serverMessage}`;
        } else if (error.message) {
          errorMessage = error.message;
        }
        Alert.alert('Error', errorMessage);
        throw new Error(errorMessage);
      }
    };
    fetchData();
  }, []);

  const handleUpdatePersonalInfo = async () => {
    const userId = await AsyncStorage.getItem('userId');
    const requestBody = {
      userId: userId,
      height: height,
      weight: weight,
      skinTone: skinTone,
      chestSize: chest,
      waistSize: waist,
      bicepsSize: biceps,
      hairColor: hairColor,
      heightUnit: heightUnit,
      weightUnit: weightUnit,
      bust: bust,
      hip: hip,
    };
    try {
      const response = await privateAPI.put(`user/updateBiologicalDetails`, requestBody, {});

      setIsEditing(false);
      ToastAndroid.show('Personal info updated successfully', ToastAndroid.SHORT);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const skinToneOptions = [
    'Asian Skin Color',
    'Arab Skin Color',
    'Black Skin Color',
    'Latine Skin Color',
    'Indian Skin Color',
    'White Skin Color',
    'Other Mixed Skin Color',
  ];
  const hairColorOptions = [
    'Blonde',
    'Black',
    'Brunette',
    'Red',
    'White',
    'Gold',
    'Silver',
    'Brown',
    'Purple',
    'Blue',
    'Other',
  ];

  return (
    <>
      <View style={styles.container}>
        <View style={styles.bio_title}>
          <TouchableOpacity style={styles.bio_title_touchable} onPress={toggleExpanded}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <FontAwesome name="male" size={20} color="black" style={styles.sectionIcon} />
              <Text style={styles.bio_title_text}>BODY MEASUREMENT</Text>
            </View>
            <View style={styles.downArrowContainer}>
              <Image
                source={Images.down_arrow}
                style={[styles.downArrow, expanded ? null : { transform: [{ rotate: '-90deg' }] }]}
              />
            </View>
          </TouchableOpacity>
        </View>
        {expanded && (
          <View style={styles.bio_content}>
            {ownerId == routedId && (
              <View style={{ alignSelf: 'flex-end' }}>
                {isEditing ? null : (
                  <TouchableOpacity onPress={() => setIsEditing(true)}>
                    <Text style={styles.editButton}>Edit</Text>
                  </TouchableOpacity>
                )}

                {isEditing && (
                  <TouchableOpacity onPress={handleUpdatePersonalInfo}>
                    <Text style={styles.editButton}>Save</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            <View
              style={{
                flex: 1,
                flexDirection: 'column',
                alignItems: 'flex-end',
                marginTop: 3,
              }}
            >
              {/* HEIGHT */}
              <InfoRow label="Height">
                <View style={[styles.innerShadowBox, styles.boxCommon]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <FastImage
                      source={Images.Height_iconNew}
                      style={{ width: responsiveWidth(8), height: responsiveHeight(4) }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    {isEditing ? (
                      <View
                        style={{
                          height: responsiveHeight(5),
                          flexDirection: 'row',
                          marginLeft: responsiveWidth(3),
                          alignItems: 'center',
                        }}
                      >
                        <TextInput
                          style={{
                            color: 'black',
                            fontSize: responsiveFontSize(1.8),
                            fontWeight: '500',
                            width: responsiveWidth(25),
                          }}
                          placeholderTextColor={'black'}
                          value={height}
                          onChangeText={setHeight}
                          keyboardType="numeric"
                          placeholder={`Height?`}
                        />
                        <Text style={{ color: 'black' }}>{heightUnit}</Text>
                        {/* Unit Picker */}
                        <Picker
                          selectedValue={heightUnit}
                          style={{
                            width: responsiveWidth(15),
                            marginLeft: responsiveWidth(2),
                            height: '100%',
                          }}
                          dropdownIconColor={'black'}
                          onValueChange={setHeightUnit}
                        >
                          <Picker.Item label="Cms" value="Cms" />
                          <Picker.Item label="inch" value="Inch" />
                          <Picker.Item label="feet" value="Feet" />
                        </Picker>
                      </View>
                    ) : (
                      <Text
                        style={{
                          marginLeft: responsiveWidth(3),
                          color: 'black',
                          fontSize: 14,
                          fontWeight: '500',
                        }}
                      >
                        {height} {heightUnit}
                      </Text>
                    )}
                  </View>
                </View>
              </InfoRow>
              {/* WEIGHT */}
              <InfoRow label="Weight">
                <View style={[styles.innerShadowBox, styles.boxCommon]}>
                  <View
                    style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 2, flex: 1 }}
                  >
                    <FastImage
                      source={Images.Weight_iconNew}
                      style={{ width: 40, height: 40 }} // fixed size for icon
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    {isEditing ? (
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          flex: 1,
                          marginLeft: 10,
                        }}
                      >
                        <TextInput
                          style={{
                            color: 'black',
                            fontSize: 16,
                            fontWeight: '500',
                            flex: 1,
                            height: 40,
                            paddingHorizontal: 8,
                          }}
                          placeholderTextColor={'black'}
                          value={weight}
                          onChangeText={setWeight}
                          placeholder="Weight?"
                          keyboardType="numeric"
                        />
                        <Picker
                          selectedValue={weightUnit}
                          dropdownIconColor={'black'}
                          style={{ width: 100, color: 'black' }}
                          onValueChange={itemValue => setWeightUnit(itemValue)}
                        >
                          <Picker.Item label="kgs" value="kgs" />
                          <Picker.Item label="lb" value="lb" />
                        </Picker>
                      </View>
                    ) : (
                      <Text
                        style={{
                          marginLeft: 12,
                          color: 'black',
                          fontSize: 14,
                          fontWeight: '500',
                          flex: 1,
                        }}
                      >
                        {weight} {weightUnit}
                      </Text>
                    )}
                  </View>
                </View>
              </InfoRow>

              {/* SKIN TONE */}
              <InfoRow label="Skin Tone">
                <View style={[styles.innerShadowBox, styles.boxCommon]}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginLeft: responsiveWidth(1),
                    }}
                  >
                    <FastImage
                      source={Images.skin_tone_iconNew}
                      style={{ width: responsiveWidth(8), height: responsiveHeight(4) }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    {isEditing ? (
                      <RNPickerSelect
                        placeholder={{
                          label: 'Select *',
                          value: '',
                        }}
                        value={skinTone}
                        onValueChange={setSkinTone}
                        items={skinToneOptions.map(tone => ({
                          label: tone,
                          value: tone,
                        }))}
                        style={{
                          inputAndroid: {
                            color: 'black',
                            fontSize: responsiveFontSize(1.8),
                            fontWeight: '500',
                            marginLeft: responsiveWidth(2),
                            width: responsiveWidth(50),
                          },
                          inputIOS: {
                            color: 'black',
                            fontSize: responsiveFontSize(1.8),
                            fontWeight: '500',
                            marginLeft: responsiveWidth(2),
                            width: responsiveWidth(50),
                          },
                          placeholder: {
                            color: 'gray',
                          },
                        }}
                      />
                    ) : (
                      <Text
                        style={{
                          marginLeft: responsiveWidth(3),
                          color: 'black',
                          fontSize: responsiveFontSize(1.8),
                          fontWeight: '500',
                        }}
                      >
                        {skinTone}
                      </Text>
                    )}
                  </View>
                </View>
              </InfoRow>
              {/* HAIR COLOR */}
              <InfoRow label="Hair Color">
                <View style={[styles.innerShadowBox, styles.boxCommon]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <FastImage
                      source={Images.Hair_ColourNew}
                      style={{ width: responsiveWidth(8), height: responsiveHeight(4) }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    {isEditing ? (
                      <RNPickerSelect
                        placeholder={{
                          label: 'Select *',
                          value: '',
                        }}
                        value={hairColor}
                        onValueChange={setHairColor}
                        items={hairColorOptions.map(color => ({
                          label: color,
                          value: color,
                        }))}
                        style={{
                          inputAndroid: {
                            color: 'black',
                            fontSize: responsiveFontSize(1.8),
                            fontWeight: '500',
                            marginLeft: responsiveWidth(3),
                            width: responsiveWidth(50),
                          },
                          inputIOS: {
                            color: 'black',
                            fontSize: responsiveFontSize(1.8),
                            fontWeight: '500',
                            marginLeft: responsiveWidth(3),
                            width: responsiveWidth(50),
                          },
                          placeholder: {
                            color: 'gray',
                          },
                          iconContainer: {
                            top: 12,
                            right: 10,
                          },
                        }}
                        useNativeAndroidPickerStyle={false}
                        MaterialDesignIcons={() => (
                          <View
                            style={{
                              backgroundColor: 'transparent',
                              borderTopWidth: 6,
                              borderTopColor: 'black',
                              borderRightWidth: 6,
                              borderRightColor: 'transparent',
                              borderLeftWidth: 6,
                              borderLeftColor: 'transparent',
                              width: 0,
                              height: 0,
                            }}
                          />
                        )}
                      />
                    ) : (
                      <Text
                        style={{
                          marginLeft: responsiveWidth(3),
                          color: 'black',
                          fontSize: responsiveFontSize(1.8),
                          fontWeight: '500',
                        }}
                      >
                        {hairColor}
                      </Text>
                    )}
                  </View>
                </View>
              </InfoRow>
              <InfoRow label="BMI">
                <View style={styles.boxCommonsmallconatiner}>
                  {/* CHEST/BUST */}
                  <View style={[styles.innerShadowBoxsmall, styles.boxCommonsmall]}>
                    <Text
                      style={{
                        color: 'black',
                        fontWeight: '700',
                        fontSize: responsiveFontSize(1.6),
                        marginBottom: responsiveHeight(0.3),
                      }}
                    >
                      {gender === 'Female' ? 'BUST' : 'CHEST'}
                    </Text>

                    {isEditing ? (
                      <TextInput
                        style={{
                          color: 'black',
                          fontSize: responsiveFontSize(1.4),
                          fontWeight: '700',
                          textAlign: 'center',
                          width: '100%',
                          padding: 0,
                          height: responsiveHeight(2.5),
                        }}
                        placeholder={`Enter ${gender === 'Female' ? 'Bust' : 'Chest'}`}
                        value={gender === 'Female' ? bust : chest}
                        onChangeText={gender === 'Female' ? setBust : setChest}
                        keyboardType="numeric"
                        placeholderTextColor="gray"
                      />
                    ) : (
                      <Text
                        style={{
                          color: 'black',
                          fontSize: responsiveFontSize(1.8),
                          fontWeight: '800',
                        }}
                      >
                        {gender === 'Female' ? bust : chest}{' '}
                        {gender === 'Female' && bust ? 'in' : chest ? 'in' : ''}
                      </Text>
                    )}
                  </View>

                  {/* WAIST */}
                  <View style={[styles.innerShadowBoxsmall, styles.boxCommonsmall]}>
                    <Text
                      style={{
                        color: 'black',
                        fontWeight: '700',
                        fontSize: responsiveFontSize(1.6),
                        marginBottom: responsiveHeight(0.3),
                      }}
                    >
                      WAIST
                    </Text>

                    {isEditing ? (
                      <TextInput
                        style={{
                          color: 'black',
                          fontSize: responsiveFontSize(1.4),
                          fontWeight: '500',
                          textAlign: 'center',
                          padding: 0,
                          margin: 0,
                          height: responsiveHeight(2.5),
                          width: '100%',
                        }}
                        placeholderTextColor="gray"
                        value={waist}
                        onChangeText={setWaist}
                        placeholder="Waist?"
                        keyboardType="numeric"
                      />
                    ) : (
                      <Text
                        style={{
                          color: 'black',
                          fontSize: responsiveFontSize(1.8),
                          fontWeight: '800',
                        }}
                      >
                        {waist} {waist ? 'in' : ''}
                      </Text>
                    )}
                  </View>

                  {/* HIP/BICEPS */}
                  <View style={[styles.innerShadowBoxsmall, styles.boxCommonsmall]}>
                    <Text
                      style={{
                        color: 'black',
                        fontWeight: '700',
                        fontSize: responsiveFontSize(1.6),
                        marginBottom: responsiveHeight(0.3),
                      }}
                    >
                      {gender === 'Female' ? 'HIP' : 'BICEPS'}
                    </Text>

                    {isEditing ? (
                      <TextInput
                        style={{
                          color: 'black',
                          fontSize: responsiveFontSize(1.4),
                          fontWeight: '700',
                          textAlign: 'center',
                          width: '100%',
                          padding: 0,
                          height: responsiveHeight(2.5),
                        }}
                        placeholder={`Enter ${gender === 'Female' ? 'Hip' : 'Biceps'}`}
                        value={gender === 'Female' ? hip : biceps}
                        onChangeText={gender === 'Female' ? setHip : setBiceps}
                        keyboardType="numeric"
                        placeholderTextColor="gray"
                      />
                    ) : (
                      <Text
                        style={{
                          color: 'black',
                          fontSize: responsiveFontSize(1.8),
                          fontWeight: '800',
                        }}
                      >
                        {gender === 'Female' ? hip : biceps}{' '}
                        {gender === 'Female' && hip ? 'in' : biceps ? 'in' : ''}
                      </Text>
                    )}
                  </View>
                </View>
              </InfoRow>
            </View>
          </View>
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  picker: {},
  Skinpicker: {
    justifyContent: 'center',
    alignItems: 'center',
    width: responsiveWidth(55),
    right: responsiveWidth(3),
    height: responsiveHeight(5),
    bottom: responsiveHeight(1),
  },

  bio_content: {
    flex: 1,
    padding: responsiveWidth(2.5),
  },
  editButton: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',

    textDecorationLine: 'underline',
    alignSelf: 'flex-end',
    paddingRight: responsiveWidth(3),
    color: 'black',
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
    marginRight: responsiveWidth(5),
  },
  bio_title_text: {
    fontWeight: 'bold',
    fontSize: 18,
    color: 'black',
    fontFamily: 'Cochin',
    width: responsiveWidth(70),
    textAlign: 'left',
    right: 2,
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

  innerShadowBox: {
    flexDirection: 'row',
    alignItems: 'center',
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
  boxCommon: {
    width: responsiveWidth(63),
    height: responsiveHeight(5),
    marginBottom: responsiveHeight(1),
  },
  boxCommonsmall: {
    width: responsiveWidth(20),
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: responsiveHeight(0.7),
    height: responsiveHeight(5),
  },
  innerShadowBoxsmall: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  boxCommonsmallconatiner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: responsiveWidth(63),
    height: responsiveHeight(5),
  },
});

export default BodyMeasurement;
