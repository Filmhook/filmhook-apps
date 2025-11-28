import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { Image, Modal, TouchableOpacity } from 'react-native';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Icon from '@react-native-vector-icons/material-design-icons';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';

const MarketPlaceRequest = () => {
  const [selectedOption, setSelectedOption] = useState('buying');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [buyingData, setBuyingData] = useState([]);
  const [sellingData, setSellingData] = useState([]);
  const { backgroundColor, color } = useContext(ThemeContext);
  const token =
    'eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Im1kZGluZXNoMTA4QGdtYWlsLmNvbSIsInVzZXJUeXBlIjoiSW5kdXN0cnkgVXNlciIsImlhdCI6MTczMDgxMzE2NSwiZXhwIjoxNzMwODE0MzY1fQ.RB7mhStNDZojCLFt8MnBdppUHSRRAJ2GOH3u0zmWGPJ6uI-uQUGiLnTz4CK4LlKeAX1xwqPjZleBgFd8h2ggAw'; // Replace with your actual token

  useEffect(() => {
    fetchData();
  }, [selectedOption]);

  const fetchData = async () => {
    try {
      const marketType = selectedOption === 'buying' ? 'buyer' : 'seller';
      const response = await privateAPI.post(`/marketPlace/getMarketPlaceByMarketTypeByUserId`, {
        marketType: marketType,
      });
      const data = response.data.receivers.map(item => ({
        id: item.id,
        name: item.name,
        profilePic: item.profilePic,
        accept: item.accept,
      }));
      selectedOption === 'buying' ? setBuyingData(data) : setSellingData(data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleItemPress = data => {
    setSelectedItem(data);
    setModalVisible(true);
  };

  const renderModalContent = () => {
    if (!selectedItem) return null;

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>ID: {selectedItem.id}</Text>
            <Text style={styles.modalText}>Name: {selectedItem.name}</Text>
            <Text style={styles.modalText}>
              Status: {selectedItem.accept ? 'Message' : 'Pending'}
            </Text>
            <TouchableOpacity
              style={[styles.statusContainer, selectedItem.accept && styles.activeStatusColor]}
            >
              {selectedItem.accept && (
                <Icon name="chat" size={20} color="white" style={styles.chatIcon} />
              )}
              <Text style={[styles.statusText, selectedItem.accept && styles.activecolor]}>
                {selectedItem.accept ? 'Message' : 'Pending'}
              </Text>
            </TouchableOpacity>
            <Pressable style={styles.closeButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.header}>
        <Text style={[styles.headerText, { color: color }]}>Market Place Info</Text>
      </View>
      <View style={styles.buttonContainer}>
        <Pressable
          style={[styles.button, selectedOption === 'buying' && styles.activeButton]}
          onPress={() => setSelectedOption('buying')}
        >
          <Text style={[styles.buttonText, selectedOption === 'buying' && styles.activeButtonText]}>
            Buying
          </Text>
        </Pressable>
        <Pressable
          style={[styles.button, selectedOption === 'selling' && styles.activeButton]}
          onPress={() => setSelectedOption('selling')}
        >
          <Text
            style={[styles.buttonText, selectedOption === 'selling' && styles.activeButtonText]}
          >
            Selling
          </Text>
        </Pressable>
      </View>
      <View>
        {(selectedOption === 'buying' ? buyingData : sellingData).map(data => (
          <TouchableOpacity
            key={data.id}
            style={styles.itemContainer}
            onPress={() => handleItemPress(data)}
          >
            <View style={styles.avatarContainer}>
              <Image
                style={styles.avatarImage}
                resizeMode="cover"
                source={{ uri: data.profilePic }}
              />
            </View>
            <View style={styles.infoContainer}>
              <Text style={styles.itemText}>{data.name}</Text>
              <TouchableOpacity
                style={[styles.statusContainer, data.accept && styles.activeStatusColor]}
              >
                {data.accept && (
                  <Icon name="chat" size={20} color="white" style={styles.chatIcon} />
                )}
                <Text style={[styles.statusText, data.accept && styles.activecolor]}>
                  {data.accept ? 'Message' : 'Pending'}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </View>
      {renderModalContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    padding: responsiveWidth(5),
  },
  header: {
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
  },
  headerText: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    color: '#333',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: responsiveHeight(2),
  },
  button: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(5),
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    marginHorizontal: responsiveWidth(2),
  },
  activeButton: {
    backgroundColor: '#007bff',
  },
  buttonText: {
    fontSize: responsiveFontSize(2),
    color: '#666',
    textAlign: 'center',
  },
  activeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: responsiveHeight(1.5),
    borderRadius: 8,
    marginBottom: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  avatarContainer: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(7.5),
    overflow: 'hidden',
    marginRight: responsiveWidth(3),
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    flex: 1,
  },
  itemText: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: responsiveHeight(0.5),
    paddingVertical: responsiveHeight(0.5),
    paddingHorizontal: responsiveWidth(3),
    borderRadius: 5,
    backgroundColor: '#e0e0e0',
  },
  activeStatusColor: {
    backgroundColor: '#007bff',
  },
  statusText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    marginLeft: responsiveWidth(1),
  },
  activecolor: {
    color: '#fff',
  },
  chatIcon: {
    marginRight: responsiveWidth(1),
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: responsiveWidth(80),
    backgroundColor: '#fff',
    padding: responsiveHeight(2),
    borderRadius: 8,
    alignItems: 'center',
  },
  modalText: {
    fontSize: responsiveFontSize(2),
    color: '#333',
    marginBottom: responsiveHeight(1),
  },
  closeButton: {
    marginTop: responsiveHeight(2),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(5),
    backgroundColor: '#007bff',
    borderRadius: 5,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
});

export default MarketPlaceRequest;
