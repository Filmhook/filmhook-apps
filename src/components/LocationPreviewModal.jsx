import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useContext, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { ThemeContext } from '../theme/ThemeProvider';
import { Text } from './themed';

const LocationPreviewModal = ({ visible, onClose, onSend, locationData }) => {
  const theme = useContext(ThemeContext);
  const [isSending, setIsSending] = useState(false);
  const mapRef = useRef(null);
  const isSendingRef = useRef(false); // 👈 ADD alongside mapRef

  const { width, height } = useWindowDimensions();

  if (!visible || !locationData) return null;

  const { latitude, longitude, address } = locationData;

  console.log('locationData:', JSON.stringify(locationData));

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 999 }]}>
      <Pressable
        style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
        onPress={onClose}
      />

      <View style={[styles.mapContainer, {
        backgroundColor: theme.backgroundColor,
      }]}>

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.pressable}>
            <Ionicons name="arrow-back" size={24} color={theme.color} />
          </Pressable>
          <Text style={[styles.btnText, { color: theme.color }]}>
            Send Location
          </Text>
          <View style={styles.seperator} />
        </View>

        {/* WebView — hardcoded pixel size, no flex */}
        <MapView
          ref={mapRef}
          style={{ width: width, height: height * 0.45 }}
          provider="google"
          initialRegion={{
            latitude,
            longitude,
            latitudeDelta: 150,    // 👈 start fully zoomed out (world view)
            longitudeDelta: 150,
          }}
          scrollEnabled={true}
          zoomEnabled={true}
          zoomControlEnabled={true}
          pitchEnabled={false}
          rotateEnabled={false}
          onMapReady={() => {
            // Wait a moment then fly in to the location
            setTimeout(() => {
              mapRef.current?.animateToRegion(
                {
                  latitude,
                  longitude,
                  latitudeDelta: 0.005,   // 👈 final zoom (street level)
                  longitudeDelta: 0.005,
                },
                1500  // 👈 animation duration in ms
              );
            }, 500); // slight delay to let map fully render first
          }}
        >
          <Marker coordinate={{ latitude, longitude }} />
        </MapView>


        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={[styles.address, { color: theme.color }]} numberOfLines={2}>
            📍 {address}
          </Text>
          <Pressable
            onPress={async () => {
              console.log('🔵 [7] Send button pressed, isSendingRef:', isSendingRef.current);
              if (isSendingRef.current) return;
              isSendingRef.current = true;
              setIsSending(true);
              console.log('🔵 [8] calling onSend');
              await onSend({ latitude, longitude, address });
              isSendingRef.current = false;
              setIsSending(false);
            }}

            style={styles.sendButton}
          >
            {isSending
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.sendText}>Send</Text>
            }
          </Pressable>
        </View>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sendText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  sendButton: {
    backgroundColor: '#00a2e8',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  address: { marginBottom: 14 },
  footerContainer: { padding: 16 },
  seperator: { width: 40 },
  pressable: { width: 40 },
  btnText: { fontSize: 17, fontWeight: '600', },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  mapContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

})

export default LocationPreviewModal;
