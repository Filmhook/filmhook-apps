import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { AuditionServices } from '../../../src/hooks/services';
import AuditionList from '../../../src/components/AuditionList';
import AuditionListHeader from './AuditionListHeader';

const AudditionPostView = () => {
  const route = useRoute();
  const { selectedJobId, subProfessionName, iconFilePath } = route.params;
  // console.log("selectedJobId", selectedJobId)
  const header = (
    <>
      {/* <View style={styles.nearLocation}>
                <Text style={styles.nearLocationText}>
                    Showing 47 jobs with 13 Productions near Valasaravakkam, Chennai
                </Text>
            </View> */}
      <View style={styles.categoryContainer}>
        <View style={{ width: 40, height: 40 }}>
          <Image source={{ uri: iconFilePath }} style={{ width: '100%', height: '100%' }} />
        </View>
        <Text style={styles.subName}>{subProfessionName}</Text>
      </View>
    </>
  );

  return (
    <>
      <AuditionListHeader />
      <AuditionList
        fetchData={() => AuditionServices.fetchAudtionPost(selectedJobId)}
        header={header}
      />
    </>
  );
};

export default AudditionPostView;

const styles = StyleSheet.create({
  nearLocation: {
    borderTopColor: '#000',
    borderBottomColor: '#000',
    borderTopWidth: 2,
    borderBottomWidth: 2,
    paddingVertical: 10,
  },
  nearLocationText: {
    fontSize: 17,
    color: '#333333',
    textAlign: 'center',
  },
  subName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333333',
    marginVertical: 15,
    textTransform: 'uppercase',
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#f2f2f2',
    gap: 10,
  },
});
