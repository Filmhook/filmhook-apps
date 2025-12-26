import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Video from 'react-native-video';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import RadioButton from '../../components/RadioButton';

const Selectyourgoal = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { imageUrls = [], description, id } = route.params || {};
  console.log('image', imageUrls);
  console.log('description', description);
  console.log('id', id);
  const { backgroundColor, color } = useContext(ThemeContext);
  const mediaUrls = typeof imageUrls === 'string' ? [imageUrls] : imageUrls;

  const [selectedOption, setSelectedOption] = useState(null);

  const isVideo = url => {
    return url.endsWith('.mp4') || url.endsWith('.mov');
  };
  const handleNextPress = async () => {
    if (!selectedOption) {
      Alert.alert('Please select a goal.');
      return;
    }

    const visitPage = selectedOption === 'website_visits' ? '1' : '2';

    const requestBody = {
      postId: id,
      visitPage: visitPage,
    };

    try {
      const response = await privateAPI.post('/promote/addVisitPage', requestBody);

      if (response.status === 200) {
        const promotionId = response.data.response.promotionId;

        if (selectedOption === 'website_visits') {
          navigation.navigate('Actionbutton', {
            imageUrls: mediaUrls,
            description: description,
            id: id,
            promotionId: promotionId,
          });
        } else if (selectedOption === 'message_visits') {
          navigation.navigate('SocialMediaOptions', {
            imageUrls: mediaUrls,
            description: description,
            id: id,
            promotionId: promotionId,
          });
        }
      } else {
        Alert.alert('Error', 'API call failed.');
      }
    } catch (error) {
      console.error('API call error:', error);
      Alert.alert('Error', 'Failed to send data.');
    }
  };

  return (
    <ScrollView>
      <View style={[styles.container, { backgroundColor }]}>
        {description && <Text style={styles.description}>Post Description: {description}</Text>}

        <View style={styles.mediaContainer}>
          {Array.isArray(mediaUrls) && mediaUrls.length > 0 ? (
            <FlatList
              data={mediaUrls}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <View style={styles.mediaItem}>
                  {isVideo(item) ? (
                    <Video
                      source={{ uri: item }}
                      style={styles.mediaVideo}
                      resizeMode="cover"
                      repeat={true}
                      controls={true}
                    />
                  ) : (
                    <Image source={{ uri: item }} style={styles.mediaImage} />
                  )}
                </View>
              )}
            />
          ) : (
            <Text style={styles.noMediaText}>No media available</Text>
          )}
        </View>

        <View style={styles.goalContainer}>
          <Text style={[styles.heading, { color: color }]}>Select a goal</Text>
          <Text style={[styles.subHeading, { color: color }]}>
            What results would you like from this ad
          </Text>
        </View>

        <View style={styles.radioGroup}>
          <RadioButton
            value="website_visits"
            label={<Text style={{ color: color }}>More website visits</Text>}
          />
          <RadioButton
            value="message_visits"
            label={<Text style={{ color: color }}>More message visits</Text>}
          />
        </View>

        <View style={styles.gradientButton}>
          <TouchableOpacity
            onPress={handleNextPress}
            style={styles.nextButton}
          >
            <Text style={styles.nextButtonText}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default Selectyourgoal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  description: {
    marginBottom: responsiveHeight(2),
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
    marginTop: responsiveHeight(2),
  },
  mediaContainer: {
    width: responsiveWidth(100),
    height: responsiveHeight(50),
    position: 'relative',
  },
  mediaItem: {
    width: responsiveWidth(100),
    height: responsiveHeight(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  mediaVideo: {
    width: '100%',
    height: '100%',
  },
  noMediaText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: 'gray',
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
  gradientButton: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    borderRadius: 25,
  },
  nextButton: {
    paddingVertical: 10,
    paddingHorizontal: 50,
    backgroundColor: '#00A2E8',
    borderRadius: 25,
  },
  nextButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.5),
  },
});
