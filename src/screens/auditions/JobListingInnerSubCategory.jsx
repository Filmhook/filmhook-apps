import { FlatList, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { Images } from '../../../src/constants/assetsImports';
import { AuditionCategories } from '../../../src/utils/data';
import { AuditionServices } from '../../../src/hooks/services';
import UserCart from '../../Assets/icons/user-cart-icon';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Counter from './Counter';

const JobListingCategory = () => {
  const [auditionCategories, setAuditionCategories] = useState([]);
  const navigate = useNavigation();
  const fetchAuditionCategories = async () => {
    const response = await AuditionServices.fetchAuditionSubCategories();
    setAuditionCategories(response);
  };

  useEffect(() => {
    fetchAuditionCategories();
  }, []);

  const handleNext = () => navigate.navigate('AuditionCart');

  return (
    <>
      <FlatList
        contentContainerStyle={{ paddingHorizontal: 16 }}
        data={auditionCategories}
        keyExtractor={(item, index) => index.toString()}
        numColumns={3}
        ListHeaderComponent={
          <View style={styles.paddedContainer}>
            <View style={[styles.row, { justifyContent: 'space-between' }]}>
              <View style={styles.row}>
                <Image source={Images.jobListing} style={styles.menuIcon} />
                <Text style={styles.menuTitle}>Audition / Job Listing </Text>
              </View>
              <View>
                <View style={styles.iconBg}>
                  <UserCart size={30} />
                </View>
                <Text style={styles.badge}>23</Text>
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.categoryCardContainer}
            onPress={() => navigate.navigate('JobListingInnerSubCategory')}
          >
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <View
                style={{
                  backgroundColor: '#eaebfc',
                  borderRadius: 15,
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 60,
                  height: 60,
                }}
              >
                <UserCart size={50} />
              </View>
              <Text
                style={{ color: 'black', marginTop: 5, fontWeight: '700', textAlign: 'center' }}
              >
                {item.text}
              </Text>
            </View>
            <View>
              {/* Implement a counter here */}
              <Counter />
            </View>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <TouchableOpacity style={styles.continueBtn} onPress={handleNext}>
            <Text style={styles.btnText}>Continue</Text>
          </TouchableOpacity>
        }
      />
    </>
  );
};

export default JobListingCategory;

const styles = StyleSheet.create({
  menuIcon: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
  menuTitle: {
    fontSize: 18,
    color: 'black',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paddedContainer: {
    paddingTop: 12,
  },
  iconBg: {
    backgroundColor: '#eaebfc',
    width: 40,
    height: 40,
    borderRadius: 99,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#f44336',
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 5,
    borderRadius: 99,
  },
  categoryCardContainer: {
    margin: '1.5%',
    width: '30%',
    height: 200,
    borderRadius: 10,
    borderColor: 'black',
    borderWidth: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
