import {
  Pressable,
  ImageBackground,
  View,
  Text,
  ActivityIndicator,
  Modal,
  BackHandler,
} from 'react-native';
import Video from 'react-native-video';
import { useState, useEffect, useRef } from 'react';
import { Feather } from '@react-native-vector-icons/feather';
import { createThumbnail } from 'react-native-create-thumbnail';
import { t } from 'i18next';
import { Image } from 'react-native';
import { Images } from '../../src/constants/assetsImports';

const RenderVideo = ({
  itemFile,
  style,
  resizeMode = 'contain',
  repeat = false,
  play = false,
  videoIndex,
  onLongPress = null,
  view,
  showEye = true,
}) => {
  const [thumbnailPath, setThumbnailPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fullView, setFullView] = useState(false);
  const [muted, setMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef(null);

  // useEffect(() => {
  //   if (itemFile?.filePath) {
  //     createThumbnail({
  //       url: itemFile.filePath,
  //       timeStamp: 10000,
  //     })
  //       .then((response) => {
  //         setThumbnailPath(response.path);
  //         setLoading(false);
  //       })
  //       .catch((err) => {
  //         console.error('Error creating thumbnail:', err);
  //         setLoading(false);
  //       });
  //   }
  // }, [itemFile?.filePath]);

  const handleVideoError = error => {
    console.error('Video playback error:', error);
    setVideoError(true);
  };

  if (loading) {
    return <ActivityIndicator size="small" color="#0000ff" />;
  }

  if (videoError) {
    return (
      <View
        style={[
          style,
          {
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#eee',
            color: '#000',
          },
        ]}
      >
        <Text style={{ color: '#000' }}>Could not load video</Text>
      </View>
    );
  }

  return (
    <Pressable
      onLongPress={onLongPress}
      onPress={() => {
        if (!fullView) {
          setFullView(true);
        }
      }}
      style={style}
    >
      {showEye && (
        <Text
          style={{
            color: 'white',
            fontSize: 12,
            position: 'absolute',
            left: 10,
            top: 10,
            zIndex: 99,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            paddingHorizontal: 4,
            paddingVertical: 3,
            borderRadius: 4,
          }}
        >
          {view}{' '}
          <Image
            source={Images.password_eye}
            style={{ width: 20, height: 20, tintColor: 'white' }}
          />
        </Text>
      )}
      {/* {thumbnailPath && (
        <ImageBackground
          source={{ uri: thumbnailPath }}
          style={{
            width: '100%',
            height: '100%',
            position: play ? 'absolute' : 'relative',
            zIndex: play ? 0 : 1,
            display: play && !fullView ? 'none' : 'flex',
          }}
        >
          {!play && (
            <Feather
              name="play-circle"
              size={50}
              color="white"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                marginLeft: -35,
                marginTop: -35,
              }}
            />
          )}
        </ImageBackground>
      )} */}

      {itemFile?.filePath && (
        <>
          <Video
            ref={videoRef}
            style={[style, { display: play && !fullView ? 'flex' : 'none' }]}
            source={{ uri: itemFile.filePath }}
            resizeMode={resizeMode}
            repeat={repeat}
            paused={!play || fullView}
            muted={muted}
            onError={handleVideoError}
            bufferConfig={{
              minBufferMs: 15000,
              maxBufferMs: 30000,
              bufferForPlaybackMs: 2500,
              bufferForPlaybackAfterRebufferMs: 5000,
            }}
          />
          <Pressable
            onPress={() => setMuted(!muted)}
            style={{
              position: 'absolute',
              bottom: 10,
              right: 10,
              backgroundColor: 'rgba(0,0,0,0.6)',
              padding: 6,
              borderRadius: 50,
              zIndex: 2,
            }}
          >
            <Feather name={muted ? 'volume-x' : 'volume-2'} size={20} color="white" />
          </Pressable>
        </>
      )}
      <FullScreenVideo
        filePath={itemFile?.filePath}
        fullView={fullView}
        setFullView={setFullView}
        muted={muted}
        setMuted={setMuted}
      />
    </Pressable>
  );
};

const FullScreenVideo = ({ filePath, fullView, setFullView, muted, setMuted }) => {
  const [loading, setLoading] = useState(true);
  const videoRef = useRef(null);

  // Handle Android hardware back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (fullView) {
        setFullView(false);
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, [fullView]);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={fullView}
      onRequestClose={() => setFullView(false)}
    >
      <View style={{ backgroundColor: 'black', flex: 1, position: 'relative' }}>
        {loading && (
          <ActivityIndicator
            style={{ flex: 1, zIndex: 111, position: 'absolute', top: '50%', left: '45%' }}
            size="large"
            color="#fff"
          />
        )}
        <Pressable
          style={{
            position: 'absolute',
            top: 40,
            right: 20,
            zIndex: 1,
            padding: 10,
            backgroundColor: 'white',
            borderRadius: 10,
          }}
          onPress={() => {
            setFullView(false);
          }}
        >
          <Feather name="x" color="#00a2e8" size={30} />
        </Pressable>

        <Pressable
          onPress={() => setMuted(!muted)}
          style={{
            position: 'absolute',
            bottom: 20,
            right: 20,
            zIndex: 10,
            padding: 10,
            backgroundColor: 'rgba(0,0,0,0.6)',
            borderRadius: 50,
          }}
        >
          <Feather name={muted ? 'volume-x' : 'volume-2'} size={24} color="white" />
        </Pressable>

        <Video
          ref={videoRef}
          source={{ uri: filePath }}
          style={{ width: '100%', height: '100%' }}
          onLoad={() => setLoading(false)}
          onLoadStart={() => setLoading(true)}
          onError={error => console.error('Fullscreen video error:', error)}
          paused={false}
          resizeMode={'contain'}
          repeat={true}
          muted={muted}
          controls={false}
          bufferConfig={{
            minBufferMs: 15000,
            maxBufferMs: 30000,
            bufferForPlaybackMs: 2500,
            bufferForPlaybackAfterRebufferMs: 5000,
          }}
        />
      </View>
    </Modal>
  );
};

export default RenderVideo;
