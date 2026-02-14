import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext } from 'react';
import { Image, StyleSheet } from 'react-native';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';


const ListingConfirmation = () => {
  const route = useRoute();
  const {
    selectedCountry,
    selectedCountry2,
    industries,
    industries2,
    isDubbed,
    selectedPlatform,
    roles,
    companyId,
    companyName,
  } = route.params || {};

  const navigation = useNavigation();
  const theme = useContext(ThemeContext);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View>
        <Text style={styles.title}>You're listing:</Text>
        <View style={styles.imageContainer}>
          <Image
            source={Images.listingIcon}
            style={globals.width_height_full}
            resizeMode='contain'
          />
        </View>
        <Text style={styles.title2}>
          Specified fully by listing of selected country and Mulitple Industries listed below:
        </Text>

        <View>
          <View style={[styles.boxContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
            <Text style={[styles.label, { backgroundColor: theme.backgroundColor }]}>Primary Country</Text>
            <Image source={{ uri: selectedCountry.filePath }} style={styles.image} />
            <Text style={styles.boxTitle}>{selectedCountry ? selectedCountry.name : 'None'}</Text>
          </View>
          <View>
            {industries && industries.length > 0 ? (
              industries.map((ind, idx) => (
                <View style={[styles.boxContainer, { backgroundColor: theme.backgroundColorSecondary }]} key={idx}>
                  <Text style={[styles.label, { backgroundColor: theme.backgroundColor }]}>Primary Industry</Text>
                  <Image source={{ uri: ind.iconFilePath }} style={styles.image} />
                  <Text style={styles.boxTitle} key={idx}>
                    {ind.industryName}
                  </Text>
                </View>
              ))
            ) : (
              <Text>None</Text>
            )}
          </View>
          {isDubbed && (
            <>
              <View style={[styles.boxContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={[styles.label, { backgroundColor: theme.backgroundColor }]}>Dubbed Country</Text>
                <Image
                  source={{ uri: selectedCountry2 ? selectedCountry2.filePath : null }}
                  style={styles.image} />
                <Text style={styles.boxTitle}>
                  {selectedCountry2 ? selectedCountry2.name : 'None'}
                </Text>
              </View>
              <View>
                {industries2 && industries2.length > 0 ? (
                  industries2.map((ind, idx) => (
                    <View style={[styles.boxContainer, { backgroundColor: theme.backgroundColorSecondary }]} key={idx}>
                       <Text style={[styles.label, { backgroundColor: theme.backgroundColor }]}>Dubbed Industry</Text>
                      <Image source={{ uri: ind.iconFilePath }} style={styles.image} />
                      <Text style={styles.boxTitle} key={idx}>
                        {ind.industryName}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text>None</Text>
                )}
              </View>
            </>
          )}

          <View style={[styles.boxContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
            <Text style={[styles.label, { backgroundColor: theme.backgroundColor }]}>Platform</Text>
            <Image
              source={{ uri: selectedPlatform ? selectedPlatform.iconFilePath : null }}
              style={styles.image} />
            <Text style={styles.boxTitle}>
              {' '}
              {selectedPlatform ? selectedPlatform.platformName : 'None'}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.touchableOpacity}
        onPress={() => {
          navigation.navigate('ProjectDetailsForm', {
            roles,
            selectedCountry,
            selectedCountry2,
            industries,
            industries2,
            isDubbed,
            selectedPlatform,
            companyId,
            companyName,
          });
        }}
      >
        <Text style={styles.buttonText}>
          Next
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default ListingConfirmation;

const styles = StyleSheet.create({
  buttonText: { fontSize: 16, fontWeight: 'bold', textAlign: 'center', color: 'white' },
  touchableOpacity: {
    backgroundColor: '#00a2e8',
    padding: 16,
    borderRadius: 8,
    marginTop: 20,
    width: '100%',
  },
  image: { width: 40, height: 40 },
  imageContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  container: {
    flexGrow: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  title2: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 16,
    textAlign: 'justify',
  },
  boxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 2,
    padding: 12,
    borderRadius: 8,
    gap: 10,
    position: 'relative',
  },
  boxTitle: { fontSize: 20, fontWeight: 'bold', },
  label: {
    position: 'absolute',
    top: -10,
    left: 10,
    paddingHorizontal: 6,
    fontSize: 12,
  },
});
