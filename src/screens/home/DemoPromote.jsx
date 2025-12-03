import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import RNPickerSelect from 'react-native-picker-select';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../api/privateAPI';
import { countries } from '../../utils/data';
import { getUserId } from '../../utils/utils';

const ProductionCompanyScreen = ({ navigation, route }) => {
  const [companyName, setCompanyName] = useState('');
  const [Brandname, setBrandname] = useState('');
  const [location, setLocation] = useState(null);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const { selectedObjective, postId } = route.params;
  const [isInfoVisible, setIsInfoVisible] = useState(false);
  const [isNationInfoVisible, setIsNationInfoVisible] = useState(false);
  const [isBrandName, setisBrandName] = useState(false);
  const [isCompany, SetisCompany] = useState(false);
  const [hasCompany, setHasCompany] = useState(false);
  const [uid, setUid] = useState(null);

  useEffect(() => {
    getAsyncStorage();
  }, []);

  const getAsyncStorage = async () => {
    const UID = await getUserId();
    setUid(parseInt(UID));
  };

  async function openGallery() {
    try {
      const images = await ImagePicker.openPicker({
        multiple: false,
        mediaType: 'photo',
      });
      if (!images || !images.path) throw new Error('No media selected.');
      setSelectedMedia(images.path);
    } catch (error) {
      if (error.message.includes('cancelled')) {
        return;
      }
      console.log('Image picker error:', error);
      Alert.alert(
        'Error',
        error.message ||
          'Failed to select image. Please check app permissions and storage space, then try again.',
      );
    }
  }

  const RadioButton = ({ label, value }) => (
    <TouchableOpacity style={styles.radioButtonContainer} onPress={() => setSelectedOption(value)}>
      <Text style={styles.radioText}>{label}</Text>
      <View style={styles.radioCircle}>
        {selectedOption === value && <View style={styles.selectedRb} />}
      </View>
    </TouchableOpacity>
  );

  const handleNext = async () => {
    // Base required checks
    if (!location) {
      Alert.alert('Error', 'Please select your nation.');
      return;
    }

    if (!Brandname.trim()) {
      Alert.alert('Error', 'Please enter your product / non-product name.');
      return;
    }

    if (!selectedOption) {
      Alert.alert('Error', 'Please select an advertising goal.');
      return;
    }

    // Extra checks if NOT Individual OR Individual with company
    if (!isIndividual || (isIndividual && hasCompany)) {
      if (!companyName.trim()) {
        Alert.alert('Error', 'Please enter your company/organization name.');
        return;
      }

      if (!selectedMedia) {
        Alert.alert('Error', 'Please upload your official company logo.');
        return;
      }
    }

    const visitPageValue = selectedOption === 'website_visits' ? 1 : 2;

    try {
      const formData = new FormData();

      formData.append('userId', uid);
      formData.append('visitPage', visitPageValue);
      formData.append('brandName', Brandname);
      formData.append('companyType', selectedObjective?.key);
      formData.append('companyName', companyName);
      formData.append('nation', location);

      if (selectedMedia) {
        formData.append('companyLogo', {
          uri: selectedMedia.path || selectedMedia,
          type: selectedMedia.mime || 'image/jpeg',
          name: selectedMedia.filename || `logo_${Date.now()}.jpg`,
        });
      }

      const response = await privateAPI.post('/promote/addVisitPage', formData, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('API success:', response.data);
      if (selectedOption === 'website_visits') {
        navigation.navigate('Actionbutton');
      } else {
        navigation.navigate('SocialMediaOptions');
      }
    } catch (error) {
      if (error.response) {
        console.log('Response error:', error.response.data);
        console.log('Status:', error.response.status);
      } else if (error.request) {
        console.log('Request error: No response received');
        console.log('Request object:', error.request);
      } else {
        console.log('General error:', error.message);
      }
      Alert.alert('Error', 'Something went wrong while submitting data.');
    }
  };

  // Check if the selected type is Individual
  const isIndividual = selectedObjective?.key === 'Individual';

  return (
    <ScrollView>
      <View style={styles.container}>
        {/* First Title Row */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>Promote Your Content Reach More People </Text>
          <TouchableOpacity onPress={() => setIsInfoVisible(true)}>
            <MaterialDesignIcons name="info-outline" size={20} color="#007bff" />
          </TouchableOpacity>
        </View>
        {/* First Modal */}
        <Modal
          transparent={true}
          visible={isInfoVisible}
          animationType="fade"
          onRequestClose={() => setIsInfoVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalText}>
                “Promote your content, reach more people” means boosting your post, video, image, or
                message through marketing tools (like ads, paid promotions, or special placements)
                so that it is seen by a wider audience than just your regular followers or contacts.
                Instead of waiting for people to find your content naturally, promotion helps it
                appear in front of targeted users, increasing visibility, engagement, and growth.
              </Text>
              <TouchableOpacity style={styles.closeButton} onPress={() => setIsInfoVisible(false)}>
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <View style={styles.titleRow}>
          <Text style={styles.label}>Choose your organization located</Text>
          <TouchableOpacity onPress={() => setIsNationInfoVisible(true)}>
            <MaterialDesignIcons name="info-outline" size={20} color="#007bff" />
          </TouchableOpacity>
        </View>
        <Modal
          transparent={true}
          visible={isNationInfoVisible}
          animationType="fade"
          onRequestClose={() => setIsNationInfoVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalText}>
                You need to select the country where your organization is officially located or
                registered. This helps in identifying your organization’s legal jurisdiction (laws,
                rules, and regulations that apply). It ensures that your organization is classified
                under the right region for services, communication, taxation, or promotions.
                Example: If your company is registered in India, you must select India as your
                organization’s country—even if you serve international clients.
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsNationInfoVisible(false)}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Country Picker */}
        <View style={styles.pickerSelect}>
          <RNPickerSelect
            onValueChange={setLocation}
            value={location}
            items={countries.map(c => ({
              label: c.label,
              value: c.value,
            }))}
            placeholder={{
              label: 'Choose Nation...',
              value: null,
            }}
            style={{
              placeholder: {
                color: 'black',
                fontSize: 14,
              },
              inputIOS: {
                color: 'black',
                fontSize: 16,
                paddingVertical: 12,
                paddingHorizontal: 10,
              },
              inputAndroid: {
                color: 'black',
                fontSize: 16,
                paddingVertical: 8,
                paddingHorizontal: 10,
              },
            }}
          />
        </View>

        <Text style={styles.exampleText}>For Example: "INDIA, USA, UAE and UK" etc...</Text>

        {/* Brand Name Always Visible */}
        <View style={styles.titleRow}>
          <Text style={styles.label}>Mention Your Products/Non-Products </Text>
          <TouchableOpacity onPress={() => setisBrandName(true)}>
            <MaterialDesignIcons name="info-outline" size={20} color="#007bff" />
          </TouchableOpacity>
        </View>
        <Modal visible={isBrandName} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Title */}
                <Text style={styles.modalHeading}>1. What is a Product?</Text>
                <Text style={styles.modalParagraph}>
                  A product is something created to be sold, used, or consumed.{'\n'}
                  It can be physical (things we touch) or digital (software, apps).
                </Text>

                <Text style={styles.modalSubHeading}>👉 Key points:</Text>
                <Text style={styles.modalList}>• Has features and benefits.</Text>
                <Text style={styles.modalList}>• Made for customers to use.</Text>
                <Text style={styles.modalList}>• Usually bought, sold, or consumed.</Text>

                <Text style={styles.modalSubHeading}>Examples of Products</Text>
                <Text style={styles.modalList}>
                  • Physical: Mobile phone, clothes, pen, car, food item.
                </Text>
                <Text style={styles.modalList}>
                  • Digital: Mobile app, e-book, online course, software.
                </Text>
                <Text style={styles.modalList}>
                  • Services sold as products: Insurance, banking package, Netflix subscription.
                </Text>

                <View style={styles.separator} />

                {/* Non-Product Section */}
                <Text style={styles.modalHeading}>2. What is Non-Product?</Text>
                <Text style={styles.modalParagraph}>
                  Non-product refers to things that are not created for sale as an item, but are
                  still important entities.{'\n'}
                  These are usually institutions, places, or concepts rather than sellable goods.
                </Text>

                <Text style={styles.modalSubHeading}>👉 Key points:</Text>
                <Text style={styles.modalList}>• Not sold as a “thing”.</Text>
                <Text style={styles.modalList}>
                  • Represents an identity, service, or institution.
                </Text>
                <Text style={styles.modalList}>
                  • Provides support, education, administration, or community service.
                </Text>

                <Text style={styles.modalSubHeading}>Examples of Non-Products</Text>
                <Text style={styles.modalList}>• Company / Business (Infosys, Reliance)</Text>
                <Text style={styles.modalList}>
                  • School / College / University (IIT, Oxford, local schools)
                </Text>
                <Text style={styles.modalList}>
                  • Government Office (Municipality, RTO, Post Office)
                </Text>
                <Text style={styles.modalList}>• Organizations / NGOs (Red Cross, UN, Trusts)</Text>
                <Text style={styles.modalList}>
                  • Shops & Institutions (a medical shop, a library, a hospital)
                </Text>

                {/* Extra spacing at bottom so button is visible */}
                <View style={{ height: 20 }} />
              </ScrollView>

              {/* Close Button */}
              <TouchableOpacity style={styles.closeButton} onPress={() => setisBrandName(false)}>
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal visible={isCompany} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Title */}
                <Text style={styles.modalHeading}>1.General Organization – Meaning</Text>
                <Text style={styles.modalParagraph}>
                  An Individual Organization usually refers to an organization that is independent
                  and stands on its own, not part of another group, chain, or parent body.An
                  organization is a structured group of people working together, with rules and
                  systems, to achieve a common goal — like a company, school, hospital, government
                  office, or NGO.
                </Text>
              </ScrollView>

              {/* Close Button */}
              <TouchableOpacity style={styles.closeButton} onPress={() => SetisCompany(false)}>
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <TextInput
          placeholder="Please Enter..."
          value={Brandname}
          onChangeText={setBrandname}
          style={styles.customInput}
          placeholderTextColor="black"
        />
        <Text style={styles.exampleText}>For Example: "Entity, Name, Label and Firm" etc...</Text>

        {/* If Individual → ask toggle */}
        {isIndividual && (
          <View style={{ marginVertical: 10 }}>
            <Text style={{ color: 'black', fontSize: 16, fontWeight: '600' }}>
              Do you have a company?
            </Text>
            <Switch
              value={hasCompany}
              onValueChange={val => setHasCompany(val)}
              trackColor={{ false: '#ccc', true: '#00A2E8' }}
              thumbColor={hasCompany ? '#fff' : '#fff'}
            />
          </View>
        )}

        {/* Show Company Name + Logo only if NOT Individual OR (Individual with company) */}
        {(!isIndividual || (isIndividual && hasCompany)) && (
          <>
            <View style={styles.titleRow}>
              <Text style={styles.label}>Mention Your Organization Name </Text>
              <TouchableOpacity onPress={() => SetisCompany(true)}>
                <MaterialDesignIcons name="info-outline" size={20} color="#007bff" />
              </TouchableOpacity>
            </View>
            <TextInput
              placeholder="Please Enter..."
              value={companyName}
              onChangeText={setCompanyName}
              style={styles.customInput}
              placeholderTextColor="black"
            />

            <Text style={styles.label}>Upload Official Logo</Text>
            {selectedMedia ? (
              <TouchableOpacity style={styles.logoPreview} onPress={openGallery}>
                <Image source={{ uri: selectedMedia }} style={{ width: '100%', height: '100%' }} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.uploadButton} onPress={openGallery}>
                <View style={styles.uploadLogo}>
                  <Text style={styles.uploadButtonText}>Upload Logo</Text>
                </View>
              </TouchableOpacity>
            )}
          </>
        )}

        <View style={styles.goalContainer}>
          <Text style={styles.heading}>Choose Your Goal</Text>
          <Text style={styles.subHeading}>Define Your Advertising Objective</Text>
        </View>

        <View style={styles.radioGroup}>
          <RadioButton
            value="website_visits"
            label={<Text style={{ color: 'black' }}>Get more website visits</Text>}
          />
          <RadioButton
            value="message_visits"
            label={<Text style={{ color: 'black' }}>Get more message or calls visits</Text>}
          />
        </View>
        <TouchableOpacity style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ProductionCompanyScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  title: {
    fontSize: 19,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 5,
  },
  helper: {
    fontSize: 12,
    color: 'gray',
    lineHeight: 16,
  },
  customInput: {
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 10,
    backgroundColor: '#ccc',
    fontSize: 16,
    color: 'black',
    paddingHorizontal: 10,
    paddingVertical: 12,
    marginBottom: 6,
  },
  pickerSelect: {
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 10,
    backgroundColor: '#ccc',
    marginBottom: 5,
  },
  exampleText: {
    color: '#007bff',
  },
  label: {
    fontWeight: 'bold',
    color: 'black',
    fontSize: 19,
  },
  uploadButton: {
    backgroundColor: '#bdbdbd',
    width: 150,
    height: 150,
    marginTop: 15,
    borderColor: '#000',
    borderWidth: 3,
    borderRadius: 10,
  },
  uploadButtonText: {
    color: '#000',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  logoPreview: {
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    marginBottom: 10,
    height: 150,
    width: 150,
    borderColor: '#000',
    borderWidth: 3,
    marginTop: 10,
  },
  uploadLogo: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  goalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
  },
  heading: {
    fontSize: responsiveFontSize(2),
    fontWeight: '800',
    color: 'black',
  },
  subHeading: {
    fontSize: responsiveFontSize(2),
    fontWeight: '400',
    color: 'black',
  },
  radioGroup: {
    marginTop: responsiveHeight(2),
  },
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    marginHorizontal: responsiveWidth(5),
  },
  radioText: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    flex: 1,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRb: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00A2E8',
  },
  button: {
    backgroundColor: '#00A2E8',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  modalText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 20,
    lineHeight: 20,
  },
  closeButton: {
    backgroundColor: '#00A2E8',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 8,
  },
  modalSubHeading: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    marginTop: 10,
    marginBottom: 4,
  },
  modalParagraph: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 10,
  },
  modalList: {
    fontSize: 14,
    color: '#444',
    marginLeft: 10,
    marginBottom: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 12,
  },
});
