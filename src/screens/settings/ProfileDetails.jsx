import { StyleSheet, Text, TouchableOpacity, View, ScrollView, Image } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import privateAPI from '../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../../theme/ThemeProvider';

// Reusable components
const SectionHeader = ({ title, color }) => (
  <View style={styles.sectionHeader}>
    <Text style={[styles.sectionHeaderText, { color }]}>{title}</Text>
  </View>
);

const InfoRow = ({ label, value, color, backgroundColor }) => (
  <View style={[styles.infoRow, { backgroundColor }]}>
    <Text style={[styles.label, { color }]}>{label}</Text>
    <Text style={[styles.value, { color }]}>{value || 'N/A'}</Text>
  </View>
);

const InfoRowWithImage = ({ label, value, imageUri, color, backgroundColor }) => (
  <View style={[styles.infoRowWithImage, { backgroundColor }]}>
    <View style={styles.textContainer}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
    {imageUri && <Image source={{ uri: imageUri }} style={styles.rowImage} />}
  </View>
);

const ProfileDetails = () => {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);

  // Personal details state
  const [personalDetails, setPersonalDetails] = useState({
    height: '',
    weight: '',
    skinTone: '',
    hairColor: '',
    chestSize: '',
    waistSize: '',
    bicepsSize: '',
    religion: '',
    maritalStatus: '',
    spouseName: '',
    childrenNames: '',
    motherName: '',
    fatherName: '',
    brotherNames: '',
    sisterNames: '',
    schoolName: '',
    collegeName: '',
    qualification: '',
  });

  const [industryData, setIndustryData] = useState([]);
  const [industryDataCurrent, setIndustryDataCurrent] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    await Promise.all([
      fetchUserDetails(),
      fetchIndustryPermanentDetails(),
      fetchCurrentIndustryData(),
    ]);
  };

  const fetchUserDetails = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.get(`user/getUserByUserId?userId=${userId}`);
      const user = response.data.data;

      setPersonalDetails({
        height: user.height || '',
        weight: user.weight || '',
        skinTone: user.skinTone || '',
        hairColor: user.hairColor || '',
        chestSize: user.chestSize || '',
        waistSize: user.waistSize || '',
        bicepsSize: user.bicepsSize || '',
        religion: user.religion || '',
        maritalStatus: user.maritalStatus || '',
        spouseName: user.spouseName || '',
        childrenNames: user.childrenNames || '',
        motherName: user.motherName || 'N/A',
        fatherName: user.fatherName || 'N/A',
        brotherNames: user.brotherNames || 'N/A',
        sisterNames: user.sisterNames || 'N/A',
        schoolName: user.schoolName || '',
        collegeName: user.collegeName || '',
        qualification: user.qualification || '',
      });
    } catch (error) {
      console.log('Error fetching user details:', error);
    }
  };

  const fetchIndustryPermanentDetails = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.post(
        `industryUser/getIndustryUserPermanentDetails?userId=${userId}`,
        {},
      );
      setIndustryData(response.data);
      setLoading(false);
    } catch (error) {
      console.log('Error fetching permanent industry data:', error);
      setLoading(false);
    }
  };

  const fetchCurrentIndustryData = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const response = await privateAPI.get(`industryUser/getIndustryByuserId?userId=${userId}`);
      setIndustryDataCurrent(response.data.industryData || []);
    } catch (error) {
      console.log('Error fetching current industry data:', error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={[styles.header, { backgroundColor }]}>
        <Text style={[styles.headerText, { color }]}>Profile Details</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollViewContainer}>
        {/* Body Measurements Section */}
        <SectionHeader title="Body Measurement" color={color} />
        <InfoRow
          label="Height"
          value={personalDetails.height}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Weight"
          value={personalDetails.weight}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Skin Tone"
          value={personalDetails.skinTone}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Hair Color"
          value={personalDetails.hairColor}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Chest"
          value={personalDetails.chestSize}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Waist"
          value={personalDetails.waistSize}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Biceps"
          value={personalDetails.bicepsSize}
          color={color}
          backgroundColor={backgroundColor}
        />

        {/* Personal Information Section */}
        <SectionHeader title="Personal Information" color={color} />
        <InfoRow
          label="Religion"
          value={personalDetails.religion}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Marital Status"
          value={personalDetails.maritalStatus}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Spouse"
          value={personalDetails.spouseName}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Children"
          value={personalDetails.childrenNames}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Mother"
          value={personalDetails.motherName}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Father"
          value={personalDetails.fatherName}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Brother"
          value={personalDetails.brotherNames}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Sister"
          value={personalDetails.sisterNames}
          color={color}
          backgroundColor={backgroundColor}
        />

        {/* Education Section */}
        <SectionHeader title="Education" color={color} />
        <InfoRow
          label="School"
          value={personalDetails.schoolName}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="College"
          value={personalDetails.collegeName}
          color={color}
          backgroundColor={backgroundColor}
        />
        <InfoRow
          label="Qualification"
          value={personalDetails.qualification}
          color={color}
          backgroundColor={backgroundColor}
        />

        {/* Currently Working Industry Section */}
        <SectionHeader title="Currently Working Industry" color={color} />
        {industryDataCurrent.length > 0 ? (
          industryDataCurrent.map((industry, index) => (
            <InfoRowWithImage
              key={`current-${index}`}
              label={industry.industryName}
              imageUri={industry.image}
              color={color}
              backgroundColor={backgroundColor}
            />
          ))
        ) : (
          <Text style={[styles.noDataText, { color }]}>No industry data available.</Text>
        )}

        {/* Profession Section */}
        <SectionHeader title="Profession" color={color} />
        {industryData.map((data, dataIndex) => (
          <View key={`profession-${dataIndex}`}>
            <InfoRowWithImage
              label={data.platformName}
              imageUri={data.platformImage}
              color={color}
              backgroundColor={backgroundColor}
            />

            {data.industries?.map((industry, industryIndex) => (
              <InfoRowWithImage
                key={`industry-${dataIndex}-${industryIndex}`}
                label={industry.industryName}
                imageUri={industry.industryimage}
                color={color}
                backgroundColor={backgroundColor}
              />
            ))}

            {data.professions?.map((profession, professionIndex) => (
              <React.Fragment key={`profession-${dataIndex}-${professionIndex}`}>
                <InfoRowWithImage
                  label={profession.professionName}
                  imageUri={profession.professionIcon}
                  color={color}
                  backgroundColor={backgroundColor}
                />

                {profession.subProfessions?.map((subProfession, subIndex) => (
                  <InfoRowWithImage
                    key={`sub-${dataIndex}-${professionIndex}-${subIndex}`}
                    label={subProfession.subProfessionName}
                    imageUri={subProfession.subProfessionIcon}
                    color={color}
                    backgroundColor={backgroundColor}
                  />
                ))}
              </React.Fragment>
            ))}

            <InfoRow
              label=""
              value={
                data.filmCount !== null
                  ? `${data.platformName} ${data.filmCount}`
                  : `0 ${data.platformName}`
              }
              color={color}
              backgroundColor={backgroundColor}
            />
            <InfoRow
              label="Net Worth"
              value={data.netWorth}
              color={color}
              backgroundColor={backgroundColor}
            />
            <InfoRow
              label="Daily Salary"
              value={data.dailySalary}
              color={color}
              backgroundColor={backgroundColor}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default ProfileDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    width: '100%',
    height: responsiveHeight(9),
    borderRadius: responsiveHeight(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: '900',
  },
  scrollViewContainer: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(1.5),
  },
  sectionHeader: {
    width: '100%',
    paddingVertical: responsiveHeight(1.5),
    marginTop: responsiveHeight(2),
  },
  sectionHeaderText: {
    fontWeight: '700',
    fontSize: responsiveFontSize(2.5),
    paddingLeft: responsiveWidth(2),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    minHeight: responsiveHeight(6),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
  },
  infoRowWithImage: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    minHeight: responsiveHeight(6),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    fontWeight: '700',
    fontSize: responsiveFontSize(2.5),
  },
  value: {
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    textAlign: 'right',
  },
  rowImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginLeft: responsiveWidth(2),
  },
  noDataText: {
    textAlign: 'center',
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(2),
  },
});
