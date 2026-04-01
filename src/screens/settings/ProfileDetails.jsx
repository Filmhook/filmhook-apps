import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useContext, useEffect, useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { ScrollView, Text, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import { ThemeContext } from '../../theme/ThemeProvider';

const SectionHeader = ({ title, color, backgroundColorSecondary, icon }) => (
  <View style={[styles.sectionHeader, { backgroundColor: backgroundColorSecondary }]}>

    <View style={styles.headerRow} themed={false} >
      <Image
        source={icon}
        style={styles.sectionIcon}
      />

      <Text style={[styles.sectionHeaderText, { color }]}>
        {title}
      </Text>
    </View>

  </View>
);
const InfoRow = ({ label, value, color, backgroundColorSecondary }) => (
  <View style={[styles.infoRow, { backgroundColor: backgroundColorSecondary }]}>
    <Text style={[styles.label, { color }]}>{label}</Text>
    <Text style={[styles.value, { color }]}>{value || 'N/A'}</Text>
  </View>
);

const InfoRowWithImage = ({ label, value, imageUri, color, backgroundColorSecondary }) => (
  <View style={[styles.infoRowWithImage, { backgroundColor: backgroundColorSecondary }]}>
    <View style={styles.textContainer} themed={false}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
    {imageUri && <Image source={{ uri: imageUri }} style={styles.rowImage} />}
  </View>
);

const ProfileDetails = () => {
  const { backgroundColor, color, backgroundColorSecondary } = useContext(ThemeContext);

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
  const [userType, setUserType] = useState('');
  console.log("userType=============", userType)
  const [industryData, setIndustryData] = useState([]);
  const [industryDataCurrent, setIndustryDataCurrent] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [loading, setLoading] = useState(false);
  const [bioData, setBioData] = useState({
    name: '',
    dob: '',
    gender: '',
    livingPlace: '',
    homeTown: '',
    fhCode: '',
  });
  useEffect(() => {
    fetchAllData();
    getUserType();
  });

  const getUserType = async () => {
    try {
      const type = await AsyncStorage.getItem('userType');
      setUserType(type);
      console.log("USER TYPE:", type);
    } catch (error) {
      console.log("Error getting userType:", error);
    }
  };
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
      setBioData({
        name: user.name || '',
        dob: user.dob || '',
        gender: user.gender || '',
        livingPlace: user.livingPlace || '',
        homeTown: user.birthPlace || '',
        fhCode: user.filmHookCode || '',
      });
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
    <View style={styles.container}>
      <View style={[styles.header, { backgroundColor }]}>
        <Text style={[styles.headerText, { color }]}>Profile Details</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollViewContainer}>
        {/* Body Measurements Section */}
        <SectionHeader
          title="BIOGRAPHY"
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
          icon={Images.PersonalInformation}
        />

        <InfoRow
          label="Name"
          value={bioData.name}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />

        <InfoRow
          label="ID Number"
          value={bioData.fhCode}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />

        <InfoRow
          label="Date of Birth"
          value={bioData.dob}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />

        <InfoRow
          label="Gender"
          value={bioData.gender}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />

        <InfoRow
          label="Living Place"
          value={bioData.livingPlace}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />

        <InfoRow
          label="Home Town"
          value={bioData.homeTown}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <SectionHeader title="BODY MEASUREMENT" color={color} backgroundColorSecondary={backgroundColorSecondary} icon={Images.BodyMeasurement} />
        <InfoRow
          label="Height"
          value={personalDetails.height}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Weight"
          value={personalDetails.weight}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Skin Tone"
          value={personalDetails.skinTone}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Hair Color"
          value={personalDetails.hairColor}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Chest"
          value={personalDetails.chestSize}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Waist"
          value={personalDetails.waistSize}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Biceps"
          value={personalDetails.bicepsSize}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />

        {/* Personal Information Section */}
        <SectionHeader title="PERSONAL INFORMATION" color={color} backgroundColorSecondary={backgroundColorSecondary} icon={Images.PersonalInformation}
        />
        <InfoRow
          label="Religion"
          value={personalDetails.religion}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Marital Status"
          value={personalDetails.maritalStatus}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Spouse"
          value={personalDetails.spouseName}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Children"
          value={personalDetails.childrenNames}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Mother"
          value={personalDetails.motherName}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Father"
          value={personalDetails.fatherName}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Brother"
          value={personalDetails.brotherNames}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Sister"
          value={personalDetails.sisterNames}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />

        {/* Education Section */}
        <SectionHeader title="EDUCATION" color={color} backgroundColorSecondary={backgroundColorSecondary} icon={Images.Education} />
        <InfoRow
          label="School"
          value={personalDetails.schoolName}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="College"
          value={personalDetails.collegeName}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />
        <InfoRow
          label="Qualification"
          value={personalDetails.qualification}
          color={color}
          backgroundColorSecondary={backgroundColorSecondary}
        />

        <SectionHeader title="CURRENTLY WORKING INDUSTRY" color={color} backgroundColorSecondary={backgroundColorSecondary} icon={Images.CurrentlyWorkingIndustry} />
        {industryDataCurrent.length > 0 ? (
          industryDataCurrent.map((industry, index) => (
            <InfoRowWithImage
              key={`current-${index}`}
              label={industry.industryName}
              imageUri={industry.image}
              color={color}
              backgroundColorSecondary={backgroundColorSecondary}
            />
          ))
        ) : (
          <Text style={[styles.noDataText, { color }]}>No industry data available.</Text>
        )}

        {/* Profession Section */}
        {userType !== 'Public User' && (
          <>
            <SectionHeader title="PROFESSION" color={color} backgroundColorSecondary={backgroundColorSecondary} icon={Images.Profession} />
            {industryData.map((data, dataIndex) => (
              <View key={`profession-${dataIndex}`}>
                <InfoRowWithImage
                  label={data.platformName}
                  imageUri={data.platformImage}
                  color={color}
                  backgroundColorSecondary={backgroundColorSecondary}
                />

                {data.industries?.map((industry, industryIndex) => (
                  <InfoRowWithImage
                    key={`industry-${dataIndex}-${industryIndex}`}
                    label={industry.industryName}
                    imageUri={industry.industryimage}
                    color={color}
                    backgroundColorSecondary={backgroundColorSecondary}
                  />
                ))}

                {data.professions?.map((profession, professionIndex) => (
                  <React.Fragment key={`profession-${dataIndex}-${professionIndex}`}>
                    <InfoRowWithImage
                      label={profession.professionName}
                      imageUri={profession.professionIcon}
                      color={color}
                      backgroundColorSecondary={backgroundColorSecondary}
                    />

                    {profession.subProfessions?.map((subProfession, subIndex) => (
                      <InfoRowWithImage
                        key={`sub-${dataIndex}-${professionIndex}-${subIndex}`}
                        label={subProfession.subProfessionName}
                        imageUri={subProfession.subProfessionIcon}
                        color={color}
                        backgroundColorSecondary={backgroundColorSecondary}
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
                  backgroundColorSecondary={backgroundColorSecondary}
                />
                <InfoRow
                  label="Net Worth"
                  value={data.netWorth}
                  color={color}
                  backgroundColorSecondary={backgroundColorSecondary}
                />
                <InfoRow
                  label="Daily Salary"
                  value={data.dailySalary}
                  color={color}
                  backgroundColorSecondary={backgroundColorSecondary}
                />
              </View>
            ))}
          </>
        )}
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
    width: "100%",
    paddingVertical: responsiveHeight(1),
    marginTop: responsiveHeight(2),
    borderRadius: 5,

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  sectionIcon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
    marginLeft: responsiveWidth(2),
    marginRight: responsiveWidth(2),
  },

  sectionHeaderText: {
    fontWeight: "700",
    fontSize: 18,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    minHeight: responsiveHeight(4),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  infoRowWithImage: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    minHeight: responsiveHeight(4),
    paddingHorizontal: responsiveWidth(3),
    borderRadius: responsiveHeight(1),
    marginTop: responsiveHeight(1),
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    fontWeight: '700',
    fontSize: 14,
  },
  value: {
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'right',
  },
  rowImage: {
    width: 25,
    height: 25,
    borderRadius: 2,
    marginLeft: responsiveWidth(2),
  },
  noDataText: {
    textAlign: 'center',
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(2),
  },
});
