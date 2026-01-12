import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { Feather } from '@react-native-vector-icons/feather';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  ToastAndroid
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { hairColorOptions, skinToneOptions } from '../../utils/data';
import { getUserId } from '../../utils/utils';

const InfoRow = ({ label, children }) => (
  <View style={[styles.infoRowContainer]}>
    <Text style={styles.label}>
      {label}
    </Text>
    <View style={styles.infoRowChildContainer}>{children}</View>
  </View>
);

const BodyMeasurement = ({ userId }) => {
  const [expanded, setExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [skinTone, setSkinTone] = useState('');
  const [hairColor, setHairColor] = useState('');
  const [heightUnit, setHeightUnit] = useState('');
  const [weightUnit, setWeightUnit] = useState('');
  const [bust, setBust] = useState('');
  const [hip, setHip] = useState('');
  const [gender, setGender] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [biceps, setBiceps] = useState('');
  const [ownerId, setOwnerId] = useState();
  const theme = useContext(ThemeContext);

  const routedId = userId;
  useEffect(() => {
    const fetchOwnerId = async () => {
      const id = await getUserId();
      setOwnerId(id);
    };

    fetchOwnerId();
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
  }, [userId]);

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
      await privateAPI.put(`user/updateBiologicalDetails`, requestBody, {});
      setIsEditing(false);
      ToastAndroid.show('Personal info updated successfully', ToastAndroid.SHORT);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <>
      <View style={styles.container}>
        <View style={[styles.bio_title, { backgroundColor: theme.backgroundColorSecondary }]}>
          <TouchableOpacity style={styles.bio_title_touchable} onPress={toggleExpanded}>
            <View style={[globals.fdRow, globals.align_center]} themed={false}>
              <MaterialDesignIcons name="human-male" size={30} color={theme.color} />
              <Text style={styles.bio_title_text}>BODY MEASUREMENT</Text>
            </View>
            <Feather
              name="chevron-down"
              size={22}
              color={theme.color}
              style={[
                styles.downArrow,
                !expanded && { transform: [{ rotate: '-90deg' }] },
              ]}
            />
          </TouchableOpacity>
        </View>
        {expanded && (
          <View style={styles.bio_content}>
            {ownerId === routedId && (
              <View style={globals.align_flex_end}>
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

            <View style={styles.contaner}>
              {/* HEIGHT */}
              <InfoRow label="Height">
                <View style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme?.backgroundColorSecondary }]}>
                  <View style={[globals.fdRow, globals.align_center]} themed={false}>
                    <FastImage
                      source={Images.Height_iconNew}
                      style={styles.icons}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    {isEditing ? (
                      <View style={[styles.editContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
                        <TextInput
                          style={styles.editingTextInput}
                          placeholderTextColor={'gray'}
                          value={height}
                          onChangeText={setHeight}
                          placeholder="Height"
                          keyboardType="numeric"
                        />
                        <Picker
                          placeholderTextColor={'gray'}
                          style={styles.picker1}
                          dropdownIconColor={theme.color}
                          mode='dropdown'
                          selectedValue={heightUnit}
                          onValueChange={itemValue => setHeightUnit(itemValue)}
                        >
                          <Picker.Item label="Cms" value="Cms" style={{ color: theme.color, backgroundColor: theme.backgroundColorSecondary }} />
                          <Picker.Item label="Inch" value="Inch" style={{ color: theme.color, backgroundColor: theme.backgroundColorSecondary }} />
                          <Picker.Item label="Feet" value="Feet" style={{ color: theme.color, backgroundColor: theme.backgroundColorSecondary }} />
                        </Picker>
                      </View>
                    ) : (
                      <Text
                        style={styles.text} >
                        {height} {heightUnit}
                      </Text>
                    )}
                  </View>
                </View>
              </InfoRow>

              {/* WEIGHT */}
              <InfoRow label="Weight">
                <View style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme?.backgroundColorSecondary }]}>
                  <View style={[globals.fdRow, globals.align_center]} themed={false}>
                    <FastImage
                      source={Images.Weight_iconNew}
                      style={styles.icons}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    {isEditing ? (
                      <View style={[styles.editContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
                        <TextInput
                          style={styles.editingTextInput}
                          placeholderTextColor={'gray'}
                          value={weight}
                          onChangeText={setWeight}
                          placeholder="Weight"
                          keyboardType="numeric"
                        />
                        <Picker
                          placeholderTextColor={'gray'}
                          style={styles.picker1}
                          dropdownIconColor={theme.color}
                          mode='dropdown'
                          selectedValue={weightUnit}
                          onValueChange={itemValue => setWeightUnit(itemValue)}
                        >
                          <Picker.Item label="kgs" value="kgs" style={{ color: theme.color, backgroundColor: theme.backgroundColorSecondary }} />
                          <Picker.Item label="lb" value="lb" style={{ color: theme.color, backgroundColor: theme.backgroundColorSecondary }} />
                        </Picker>
                      </View>
                    ) : (
                      <Text
                        style={styles.text} >
                        {weight} {weightUnit}
                      </Text>
                    )}
                  </View>
                </View>
              </InfoRow>

              {/* SKIN TONE */}
              <InfoRow label="Skin Tone">
                <View style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme?.backgroundColorSecondary }]}>
                  <View style={[globals.fdRow, globals.align_center]} themed={false}>
                    <FastImage
                      source={Images.skin_tone_iconNew}
                      style={styles.icons}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    {isEditing ? (
                      <View style={[styles.editContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
                        <Picker
                          selectedValue={skinTone}
                          style={styles.dropdownPicker}
                          mode="dropdown"
                          onValueChange={setSkinTone}
                          dropdownIconColor={theme.color}
                          itemStyle={styles.pickerItem}
                        >
                          <Picker.Item label="Select Skin Tone" value="" style={{ color: theme.color, backgroundColor: theme.backgroundColorSecondary }} />
                          {skinToneOptions.map(tone => (
                            <Picker.Item key={tone} label={tone} value={tone} style={{ color: theme.color, backgroundColor: theme.backgroundColorSecondary }} />
                          ))}
                        </Picker>
                      </View>
                    ) : (
                      <Text style={styles.text}>{skinTone || 'Not set'}</Text>
                    )}
                  </View>
                </View>
              </InfoRow>

              {/* HAIR COLOR */}
              <InfoRow label="Hair Color">
                <View style={[styles.innerShadowBox, styles.boxCommon, { backgroundColor: theme?.backgroundColorSecondary }]}>
                  <View style={[globals.fdRow, globals.align_center]} themed={false}>
                    <FastImage
                      source={Images.Hair_ColourNew}
                      style={styles.icons}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    {isEditing ? (
                      <View style={[styles.editContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
                        <Picker
                          selectedValue={hairColor}
                          style={styles.dropdownPicker}
                          mode="dropdown"
                          onValueChange={setHairColor}
                          dropdownIconColor={theme.color}
                          itemStyle={styles.pickerItem}
                        >
                          <Picker.Item label="Select Hair Color" value="" style={{ color: theme.color, backgroundColor: theme.backgroundColorSecondary }} />
                          {hairColorOptions.map(color => (
                            <Picker.Item key={color} label={color} value={color} style={{ color: theme.color, backgroundColor: theme.backgroundColorSecondary }} />
                          ))}
                        </Picker>
                      </View>
                    ) : (
                      <Text style={styles.text}>{hairColor || 'Not set'}</Text>
                    )}
                  </View>
                </View>
              </InfoRow>

              <InfoRow label="BMI">
                <View style={styles.boxCommonsmallconatiner}>
                  {/* CHEST/BUST */}
                  <View style={[styles.innerShadowBoxsmall, styles.boxCommonsmall, { backgroundColor: theme.backgroundColorSecondary }]}>
                    <Text
                      style={styles.smallTextContainer}
                    >
                      {gender === 'Female' ? 'BUST' : 'CHEST'}
                    </Text>

                    {isEditing ? (
                      <TextInput
                        style={styles.smallEditTextInput}
                        placeholder={`Enter ${gender === 'Female' ? 'Bust' : 'Chest'}`}
                        value={gender === 'Female' ? bust : chest}
                        onChangeText={gender === 'Female' ? setBust : setChest}
                        keyboardType="numeric"
                        placeholderTextColor="gray"
                      />
                    ) : (
                      <Text style={styles.smallBoldText} >
                        {gender === 'Female' ? bust ? bust : '-' : chest ? chest : "-"}
                        {gender === 'Female' && bust ? 'in' : chest ? 'in' : ''}
                      </Text>
                    )}
                  </View>

                  {/* WAIST */}
                  <View style={[styles.innerShadowBoxsmall, styles.boxCommonsmall, { backgroundColor: theme.backgroundColorSecondary }]}>
                    <Text
                      style={styles.smallTextContainer}
                    >
                      WAIST
                    </Text>

                    {isEditing ? (
                      <TextInput
                        style={styles.smallEditTextInput}
                        placeholderTextColor="gray"
                        value={waist}
                        onChangeText={setWaist}
                        placeholder="Waist?"
                        keyboardType="numeric"
                      />
                    ) : (
                      <Text style={styles.smallBoldText} >
                        {waist} {waist ? 'in' : ''}
                      </Text>
                    )}
                  </View>

                  {/* HIP/BICEPS */}
                  <View style={[styles.innerShadowBoxsmall, styles.boxCommonsmall, { backgroundColor: theme.backgroundColorSecondary }]}>
                    <Text
                      style={styles.smallTextContainer}
                    >
                      {gender === 'Female' ? 'HIP' : 'BICEPS'}
                    </Text>

                    {isEditing ? (
                      <TextInput
                        style={styles.smallEditTextInput}
                        placeholder={`Enter ${gender === 'Female' ? 'Hip' : 'Biceps'}`}
                        value={gender === 'Female' ? hip : biceps}
                        onChangeText={gender === 'Female' ? setHip : setBiceps}
                        keyboardType="numeric"
                        placeholderTextColor="gray"
                      />
                    ) : (
                      <Text style={styles.smallBoldText} >
                        {gender === 'Female' ? hip : biceps}
                        {gender === 'Female' && hip ? 'in' : biceps ? 'in' : ''}
                      </Text>
                    )}
                  </View>
                </View>
              </InfoRow>
            </View>
          </View >
        )}
      </View >
    </>
  );
};

const styles = StyleSheet.create({
    infoRowChildContainer: { width: "70%" },
  smallBoldText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '800',
  },
  smallEditTextInput: {
    fontSize: responsiveFontSize(1.4),
    fontWeight: '700',
    textAlign: 'center',
    width: '100%',
    padding: 0,
    height: responsiveHeight(2.5),
  },
  smallTextContainer: {
    fontWeight: '700',
    fontSize: responsiveFontSize(1.6),
    marginBottom: responsiveHeight(0.3),
  },

  picker1: { width: "100%" },
  icons: { width: 40, height: 40 },
  text: {
    marginLeft: responsiveWidth(3),
    fontSize: 14,
    fontWeight: '500',
  },

  editingTextInput: {
    fontSize: 14,
    fontWeight: '500',
    width: "100%",
  },
  editContainer: {
    height: "100%",
    width: "60%",
    flexDirection: 'row',
    alignItems: 'center',
  },
  contaner: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-end',
    marginTop: 3,
  },
  label: {
    width: "30%",
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    textAlign: 'center',
  },
  infoRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  container: {
    flex: 1,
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
    fontSize: 18,
    fontFamily: 'Cochin',
    textAlign: 'left',
    right: 2,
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
    columnGap: responsiveWidth(5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  boxCommon: {
    width: "100%",
    marginBottom: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  boxCommonsmall: {
    width: responsiveWidth(20),
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(5),
  },
  innerShadowBoxsmall: {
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
  },
  dropdownPicker: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    width: responsiveWidth(50),
    marginLeft: responsiveWidth(2),
    // color: theme.color,
    // backgroundColor: theme.backgroundColorSecondary,
    borderRadius: 5,
  },
  pickerItem: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    // color: theme.color,
    backgroundColor: 'white',
  },

});

export default BodyMeasurement;
