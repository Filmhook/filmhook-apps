import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Modal } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import privateAPI from '../../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Profilepic_edit_page() {
  const [profilevisible, setProfilevisible] = useState(false);
  const [profilepic, setProfilepic] = useState(null); // Changed initial state to null
  const [postModalVisible, setPostModalVisible] = useState(false);

  const profile_pic_dropdown = () => {
    setProfilevisible(!profilevisible);
  };
  const handleCancelPost = () => {
    // Reset states
    setProfilepic(null);
    setPostModalVisible(false);
  };
  const selectVisibility = value => {
    setPostVisibility(value);
    hideDropdown();
  };
  const renderDropdownItem = ({ item }) => (
    <TouchableOpacity onPress={() => selectVisibility(item.value)} style={{ padding: 10 }}>
      <Text>{item.label}</Text>
    </TouchableOpacity>
  );

  const edit_profile_pic = async () => {
    try {
      const image = await ImagePicker.openPicker({
        cropping: true,
      });

      if (!image) return; // If user cancels image selection

      console.log(image.uri);
      setProfilepic(image.uri);
      setPostModalVisible(true); // Always open the modal after selecting image
    } catch (error) {
      console.error('Error selecting profile picture:', error);
    }
  };

  const handleUpload = async () => {
    try {
      if (!profilepic) return; // No image selected

      const id = await AsyncStorage.getItem('userId');

      const formData = new FormData();
      formData.append('userId', id);
      formData.append('profilePhoto.files', {
        uri: profilepic,
        type: 'image/jpeg', // Adjust type as per your requirements
        name: 'profile.jpg', // Adjust name as per your requirements
      });
      formData.append('profilePhoto.description', 'Profile Pic');

      const response = await privateAPI.post('user/saveProfilePhoto', formData);
      console.log('Profile pic uploaded:', response.data);
    } catch (error) {
      console.error('Error uploading profile picture:', error);
    }
  };

  return (
    <View>
      <TouchableOpacity onPress={profile_pic_dropdown}>
        <Text
          style={{
            fontSize: 22,
            fontWeight: 'bold',
            color: '#323232',
            marginLeft: 25,
            marginTop: 20,
          }}
        >
          Profile picture
        </Text>
      </TouchableOpacity>

      {profilevisible && (
        <TouchableOpacity
          onPress={edit_profile_pic}
          style={{
            width: 150,
            height: 150,
            backgroundColor: '#C9CCD1',
            borderRadius: 80,
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 20,
            marginLeft: 100,
          }}
        >
          {profilepic ? (
            <Image
              source={{ uri: profilepic }}
              style={{ width: '100%', height: '100%', borderRadius: 80 }}
            />
          ) : (
            <Text style={{ fontSize: 16 }}>Select Profile Picture</Text>
          )}
        </TouchableOpacity>
      )}
      <Modal isVisible={postModalVisible} onBackdropPress={() => setPostModalVisible(false)}>
        <View style={styles.modalContainer}>
          <Image source={{ uri: profilepic }} style={styles.profileImage} />
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={handleCancelPost} style={styles.cancelButton}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePost} style={styles.postButton}>
              <Text style={styles.buttonText}>Post</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.hr_tag} />
    </View>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImage: {
    width: 200,
    height: 200,
    marginBottom: 10,
    borderRadius: 100,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  cancelButton: {
    width: '30%',
    backgroundColor: '#000000',
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  postButton: {
    width: '30%',
    backgroundColor: '#000000',
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
});
