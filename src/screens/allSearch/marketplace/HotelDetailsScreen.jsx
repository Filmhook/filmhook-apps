import React, { useState } from 'react';
import { StyleSheet, Modal } from 'react-native';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';
import { ScrollView, Text, TouchableOpacity, View } from '../../../components/themed';

const HotelHighlights = () => {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={styles.container}>
      {/* Highlights Section */}
      <View style={styles.section}>
        <Text style={styles.header}>Highlights</Text>
        <View style={styles.item}>
          <FontAwesome5 name="shield-alt" size={18} color="#007E33" style={styles.FontAwesome5} />
          <Text style={styles.text}>Free cancellation available</Text>
          <FontAwesome5 name="info-circle" size={14} color="gray" style={styles.infoFontAwesome5} />
        </View>
        <View style={styles.item}>
          <FontAwesome5 name="thumbs-up" size={18} color="#007E33" style={styles.FontAwesome5} />
          <Text style={styles.text}>Great for activities</Text>
          <FontAwesome5 name="info-circle" size={14} color="gray" style={styles.infoFontAwesome5} />
        </View>
        <View style={styles.item}>
          <FontAwesome5 name="plane" size={18} color="#007E33" style={styles.FontAwesome5} />
          <Text style={styles.text}>Airport transfer</Text>
          <FontAwesome5 name="info-circle" size={14} color="gray" style={styles.infoFontAwesome5} />
        </View>
        <View style={styles.item}>
          <FontAwesome5
            name="concierge-bell"
            size={18}
            color="#007E33"
            style={styles.FontAwesome5}
          />
          <Text style={styles.text}>Front desk [24-hour]</Text>
        </View>
      </View>

      {/* Top Amenities Section */}
      <View style={styles.section}>
        <View style={styles.headerRow}>
          <Text style={styles.header}>Top Amenities</Text>
          <TouchableOpacity onPress={() => setModalVisible(true)}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.item}>
          <FontAwesome5 name="check" size={18} color="#007E33" style={styles.FontAwesome5} />
          <Text style={styles.text}>Free Wi-Fi</Text>
        </View>
        <View style={styles.item}>
          <FontAwesome5 name="check" size={18} color="#007E33" style={styles.FontAwesome5} />
          <Text style={styles.text}>Free parking</Text>
        </View>
        <View style={styles.item}>
          <FontAwesome5 name="check" size={18} color="#007E33" style={styles.FontAwesome5} />
          <Text style={styles.text}>Front desk [24-hour]</Text>
        </View>
        <View style={styles.item}>
          <FontAwesome5 name="check" size={18} color="#007E33" style={styles.FontAwesome5} />
          <Text style={styles.text}>Restaurant</Text>
        </View>
        <View style={styles.item}>
          <FontAwesome5 name="check" size={18} color="#007E33" style={styles.FontAwesome5} />
          <Text style={styles.text}>Bar</Text>
        </View>
      </View>

      {/* Modal for See All Amenities */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
              <FontAwesome5 name="times" size={24} color="black" />
            </TouchableOpacity>
            <Text style={styles.modalHeader}>Amenities</Text>
            <ScrollView>
              <Text style={styles.sectionTitle}>Top Amenities</Text>
              {[
                'Free Wi-Fi',
                'Free parking',
                'Front desk [24-hour]',
                'Restaurant',
                'Bar',
                'Golf course',
                'Massage',
                'Airport transfer',
              ].map((amenity, index) => (
                <View key={index} style={styles.modalItem}>
                  <FontAwesome5
                    name="check"
                    size={18}
                    color="#007E33"
                    style={styles.FontAwesome5}
                  />
                  <Text style={styles.text}>{amenity}</Text>
                </View>
              ))}

              <Text style={styles.sectionTitle}>Accessibility</Text>
              <View style={styles.modalItem}>
                <FontAwesome5
                  name="wheelchair"
                  size={18}
                  color="#007E33"
                  style={styles.FontAwesome5}
                />
                <Text style={styles.text}>Wheelchair accessible</Text>
              </View>

              <Text style={styles.sectionTitle}>Internet Access</Text>
              {['Free Wi-Fi in all rooms!', 'Wi-Fi in public areas', 'Internet services'].map(
                (internet, index) => (
                  <View key={index} style={styles.modalItem}>
                    <FontAwesome5
                      name="wifi"
                      size={18}
                      color="#007E33"
                      style={styles.FontAwesome5}
                    />
                    <Text style={styles.text}>{internet}</Text>
                  </View>
                ),
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
  },
  section: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 3,
  },
  header: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  seeAll: {
    color: '#007bff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  FontAwesome5: {
    marginRight: 8,
  },
  text: {
    fontSize: 14,
    color: '#333',
  },
  infoFontAwesome5: {
    marginLeft: 4,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
});

export default HotelHighlights;
