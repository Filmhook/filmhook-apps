import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { Images } from '../../../src/constants/assetsImports';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import AudditionPostView from './AudditionPostView';
import { AuditionServices } from '../../../src/hooks/services';
import AuditionList from '../../../src/components/AuditionList';
import { TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getUserId } from '../../../src/utils/utils';
const CreateAudition = () => {
  const route = useRoute();
  const { id, isOwner } = route.params;
  console.log('id', id);
  const navigation = useNavigation();
  console.log(route.params.id, 'route in CreateAudition');
  const [loginuserid, setlongUserId] = useState();
  useEffect(() => {
    const fetchUserId = async () => {
      const uid = await getUserId();
      setlongUserId(uid);
    };
    fetchUserId();
  }, []);
  const [companyName, setCompanyName] = useState('');
  const [logoUrl, setLogoUrl] = useState(null);
  const [error, setError] = useState(false);
  const [userId, setUserId] = useState(null);
  const fetchCompany = async () => {
    try {
      const res = await AuditionServices.getAuditionCompany(id);

      if (res?.data) {
        setCompanyName(res.data.companyName);
        setUserId(res.data.userId);

        if (res.data.logoFilesOutput && res.data.logoFilesOutput.length > 0) {
          setLogoUrl(res.data.logoFilesOutput[0].filePath);
        }
      }
    } catch (err) {
      console.error('Failed to fetch company:', err);
    }
  };
  useEffect(() => {
    fetchCompany();
  }, []);

  const handleNext = () => {
    navigation.navigate('AssignedUsers', {
      companyId: id,
      userId: userId,
    });
  };

  console.log(id, '===id==');

  return (
    <>
      <View style={styles.companyHeading}>
        <Image
          source={
            !logoUrl || error
              ? require('./../../Assets/icons/testCompanyImage.jpeg')
              : { uri: logoUrl }
          }
          style={styles.companyLogo}
          onError={() => setError(true)}
        />
        <Text style={styles.companyName}>{companyName}</Text>
      </View>
      <TouchableOpacity
        style={styles.row}
        onPress={() => navigation.navigate('AuditionCart', { companyId: id, companyName })}
      >
        <Image source={Images.jobListing} style={styles.menuIcon} />
        <Text style={styles.menuText}>Create Audition / Job Listing </Text>
      </TouchableOpacity>
      {isOwner && loginuserid && (
        <TouchableOpacity style={styles.row} onPress={handleNext}>
          <Image source={Images.accessCode} style={styles.menuIcon} />
          <Text style={styles.menuText}>Create Code Access</Text>
        </TouchableOpacity>
      )}
      <View style={styles.activitytitlebar}>
        <MaterialIcons name="history" size={30} color="white" />
        <Text style={{ color: '#fff', fontSize: 18 }}>Activity History</Text>
      </View>
      <AuditionList fetchData={() => AuditionServices.getActivityHistory(id)} />
    </>
  );
};

export default CreateAudition;

const styles = StyleSheet.create({
  companyLogo: {
    width: 50,
    height: 50,
    borderRadius: 99,
    resizeMode: 'contain',
  },
  companyHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 20,
    width: '100%',
    backgroundColor: '#e0e0e0',
    borderTopWidth: 3,
    borderBottomWidth: 3,
  },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    width: '70%',
    textAlign: 'center',
  },
  menuIcon: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    marginHorizontal: 10,
  },
  menuText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
    width: '60%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 20,
    borderBottomWidth: 3,
    borderBottomColor: '#000',
    width: '100%',
  },
  activitytitlebar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    width: '100%',
    backgroundColor: 'gray',
    borderTopWidth: 3,
    borderBottomWidth: 3,
    justifyContent: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
});
