import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import { TextInput } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import privateAPI from '../../../api/privateAPI';
import { Alert } from 'react-native';
import Video from 'react-native-video';
import { ThemeContext } from '../../../theme/ThemeProvider';

const PromatePhoto = () => {
  const route = useRoute();
  const navigation = useNavigation(); // Access the navigation object

  const { imageUrls = [], description: initialDescription, id, promotionId } = route.params;
  console.log(' promotionId: promotionId,', promotionId);

  const [isEditing, setIsEditing] = useState(!initialDescription); // Default to editing if no description exists
  const [description, setDescription] = useState(initialDescription || ''); // Use the initial description if available

  const [currentIndex, setCurrentIndex] = useState(0); // For tracking the current item index
  const { backgroundColor, color } = useContext(ThemeContext);

  const isVideo = url => {
    return url.endsWith('.mp4') || url.endsWith('.mov');
  };

  useEffect(() => {
    const fetchDescription = async () => {
      try {
        const response = await privateAPI.post('/promote/getDescriptionByPostId', {
          id: id,
        });
        if (response.status === 200) {
          setDescription(response.data.description || ''); // Set description from API
        } else {
          Alert.alert('Error', 'Failed to fetch the description.');
        }
      } catch (error) {
        console.error('API call error:', error);
        Alert.alert('Error', 'Failed to load the description.');
      }
    };

    fetchDescription();
  }, [id]);

  // Function to handle updating the description
  const handleUpdateDescription = async () => {
    try {
      const response = await privateAPI.post('/promote/updateDescriptionByPostId', {
        id: id,
        description: description,
      });

      if (response.status === 200) {
        Alert.alert('Success', 'Description updated successfully.');
        setIsEditing(false); // Exit editing mode after saving
      } else {
        Alert.alert('Error', 'Failed to update the description.');
      }
    } catch (error) {
      console.error('API call error:', error);
      Alert.alert('Error', 'Failed to update the description.');
    }
  };

  // Function to handle the FlatList scroll event and update the current index
  const handleScroll = event => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const viewSize = event.nativeEvent.layoutMeasurement.width;
    const newIndex = Math.floor(contentOffsetX / viewSize);
    setCurrentIndex(newIndex);
  };

  // Function to handle Next button press
  const handleNextPress = async () => {
    // navigation.navigate('PromoteEdit', { id, description,promotionId, });
    try {
      const response = await privateAPI.post('/promote/updateDescriptionByPostId', {
        id: id,
        description: description,
      });

      if (response.status === 200) {
        Alert.alert('Success', 'Description updated successfully.');
        navigation.navigate('PromoteEdit', { id, description, promotionId });
      } else {
        Alert.alert('Error', 'Failed to update the description.');
      }
    } catch (error) {
      console.error('API call error:', error);
      Alert.alert('Error', 'Failed to update the description.');
    }
  };

  return (
    <ScrollView contentContainerStyle={[style.container, { backgroundColor }]}>
      <View style={style.mediaContainer}>
        <FlatList
          data={imageUrls}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => index.toString()}
          onScroll={handleScroll}
          renderItem={({ item }) => (
            <View style={style.mediaItem}>
              {isVideo(item) ? (
                <Video
                  source={{ uri: item }}
                  style={style.mediaVideo}
                  resizeMode="cover"
                  repeat={true}
                  controls={true}
                />
              ) : (
                <Image source={{ uri: item }} style={style.mediaImage} />
              )}
            </View>
          )}
        />

        {imageUrls.length > 1 && (
          <>
            <View style={style.counterContainer}>
              <Text style={style.counterText}>
                {currentIndex + 1}/{imageUrls.length}
              </Text>
            </View>

            <View style={style.dotsContainer}>
              {imageUrls.map((_, index) => (
                <View
                  key={index}
                  style={[style.dot, currentIndex === index ? style.activeDot : style.inactiveDot]}
                />
              ))}
            </View>
          </>
        )}
      </View>

      <View style={{ marginTop: 3, marginLeft: responsiveWidth(2) }}>
        <Text style={{ color: color, fontSize: responsiveFontSize(2.5), fontWeight: '700' }}>
          Description
        </Text>
      </View>

      <View style={style.descriptionContainer}>
        <TextInput
          style={style.input}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          placeholder="Enter description"
        />
      </View>

      {/* Next Button */}
      <TouchableOpacity style={style.nextButton} onPress={handleNextPress}>
        <Text style={style.nextButtonText}>Next</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default PromatePhoto;

const style = StyleSheet.create({
  container: {
    flex: 1,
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
  counterContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  counterText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#007bff',
  },
  inactiveDot: {
    backgroundColor: 'lightgray',
  },
  descriptionContainer: {
    marginVertical: responsiveHeight(2),
    padding: responsiveWidth(4),
    backgroundColor: 'white',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  descriptionText: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    marginBottom: responsiveHeight(1),
  },
  editButton: {
    backgroundColor: '#4c669f',
    paddingVertical: responsiveHeight(1.2),
    borderRadius: 8,
    alignItems: 'center',
    marginTop: responsiveHeight(1),
    width: responsiveWidth(20),
  },
  editButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: responsiveWidth(3),
    color: 'black',
    fontSize: responsiveFontSize(2),
    backgroundColor: '#f9f9f9',
  },
  saveButton: {
    backgroundColor: '#007bff',
    paddingVertical: responsiveHeight(2),
    borderRadius: 8,
    alignItems: 'center',
    marginTop: responsiveHeight(2),
    shadowColor: '#007bff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    width: responsiveWidth(20),
  },
  saveButtonText: {
    fontSize: responsiveFontSize(2.2),
    color: '#fff',
    fontWeight: 'bold',
  },
  nextButton: {
    width: responsiveWidth(20),
    backgroundColor: '#00A2E8',
    alignItems: 'center',
    padding: responsiveWidth(1),
    alignSelf: 'flex-end',
    marginRight: responsiveWidth(3),
    borderRadius: responsiveWidth(3),
  },
  nextButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
  },
});
