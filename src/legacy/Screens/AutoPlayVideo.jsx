import React, { useState, useEffect, useRef } from 'react';
import { View, Pressable, ImageBackground, ActivityIndicator, Dimensions } from 'react-native';
import Video from 'react-native-video';
import { Feather } from '@react-native-vector-icons/feather';
import { createThumbnail } from 'react-native-create-thumbnail';
import { useIsFocused } from '@react-navigation/native';

const { height } = Dimensions.get('window');

const AutoPlayVideo = ({ itemFile }) => {
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [play, setPlay] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef(null);
  const isFocused = useIsFocused(); // Detect if screen is active

  useEffect(() => {
    if (itemFile?.filePath) {
      createThumbnail({
        url: itemFile.filePath,
        timeStamp: 10000,
      })
        .then(response => {
          setThumbnail(response.path);
          setLoading(false);
        })
        .catch(err => {
          console.error('Thumbnail Error:', err);
          setLoading(false);
        });
    }
  }, [itemFile?.filePath]);

  useEffect(() => {
    // Pause when screen is not active
    if (!isFocused) setPlay(false);
  }, [isFocused]);

  return (
    <Pressable
      onPress={() => setPlay(!play)}
      style={{ width: '100%', height: height * 0.5, backgroundColor: 'black' }}
    >
      {thumbnail && !play && (
        <ImageBackground
          source={{ uri: thumbnail }}
          style={{ width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' }}
        >
          <Feather name="play-circle" size={70} color="white" />
        </ImageBackground>
      )}

      {loading && (
        <ActivityIndicator
          size="large"
          color="white"
          style={{ position: 'absolute', top: '50%', left: '50%' }}
        />
      )}

      {itemFile?.filePath && (
        <Video
          ref={videoRef}
          source={{ uri: itemFile.filePath }}
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
          paused={!play}
          muted={muted}
          repeat
          onLoadStart={() => setLoading(true)}
          onLoad={() => setLoading(false)}
          bufferConfig={{
            minBufferMs: 15000, // Buffer at least 15s
            maxBufferMs: 50000, // Buffer max 50s
            bufferForPlaybackMs: 2500, // Minimum buffer before playback
            bufferForPlaybackAfterRebufferMs: 5000, // Rebuffering buffer time
          }}
        />
      )}

      {/* Mute Toggle */}
      <Pressable
        onPress={() => setMuted(!muted)}
        style={{
          position: 'absolute',
          bottom: 10,
          right: 10,
          padding: 10,
          backgroundColor: 'rgba(0,0,0,0.6)',
          borderRadius: 50,
        }}
      >
        <Feather name={muted ? 'volume-x' : 'volume-2'} size={24} color="white" />
      </Pressable>
    </Pressable>
  );
};

export default AutoPlayVideo;
