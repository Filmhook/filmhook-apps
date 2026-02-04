import { useRoute } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import AuditionList from '../../../src/components/AuditionList';
import { AuditionServices } from '../../../src/hooks/services';
import { Text, View } from '../../components/themed';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getCurrentAddress } from '../../utils/utils';
import AuditionListHeader from './AuditionListHeader';

const AudditionPostView = () => {
  const route = useRoute();
  const theme = useContext(ThemeContext);

  const [address, setAddress] = useState('')
  const { selectedJobId, subProfessionName, iconFilePath } = route.params;
  const header = (
    <View style={styles.categoryContainer}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: iconFilePath }} style={globals.width_height_full} />
      </View>
      <Text style={styles.subName}>{subProfessionName}</Text>
    </View>
  );

  useEffect(() => {
    const loadAddress = async () => {
      try {
        const addr = await getCurrentAddress();
        if (addr) setAddress(addr);
      } catch (error) {
        console.log('getCurrentAddress error:', error);
      }
    };

    loadAddress();
  }, []);

  return (
    <View style={[globals.flex_1, globals.p_12]}>
      <AuditionListHeader
        address={address}
        color={theme.color}
      />
      <AuditionList
        fetchData={() => AuditionServices.fetchAudtionPost(selectedJobId)}
        header={header}
      />
    </View>
  );
};

export default AudditionPostView;

const styles = StyleSheet.create({
  imageContainer: { width: 40, height: 40 },
  subName: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 15,
    textTransform: 'uppercase',
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 10,
  },
});
