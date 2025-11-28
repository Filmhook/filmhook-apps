import React, { useRef, useCallback } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import PropTypes from 'prop-types';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import RenderVideo from './../../../../components/Screens/RenderVideo';
import styles from './styles';

const PostMedia = ({
  item,
  carouselHeight,
  currentIndex,
  flatListRef,
  viewabilityConfig,
  openModal,
  handleMomentumScrollEnd,
}) => {
  const playingIndex = useRef(null);

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      playingIndex.current = viewableItems[0].index;
    } else {
      playingIndex.current = null;
    }
  }, []);

  const renderItem = useCallback(
    ({ item: file, index }) => (
      <View style={[styles.slide, { height: carouselHeight }]} key={file.id}>
        {file.filePath.endsWith('.mp4') || file.filePath.endsWith('.mov') ? (
          <View style={styles.mediaWrapper}>
            <RenderVideo
              itemFile={file}
              style={styles.media}
              resizeMode="cover"
              repeat={true}
              play={index === playingIndex.current}
              videoIndex={index}
              onEnd={() => {
                if (index === playingIndex.current) {
                  playingIndex.current = null;
                }
              }}
            />
          </View>
        ) : (
          <Pressable style={styles.mediaWrapper} onPress={() => openModal(file.filePath)}>
            <FastImage
              source={{ uri: file.filePath }}
              style={styles.media}
              resizeMode={FastImage.resizeMode.cover}
            />
          </Pressable>
        )}
      </View>
    ),
    [carouselHeight, openModal],
  );

  return (
    <View style={styles.mediaContainer}>
      {item.postFiles && item.postFiles.length > 0 ? (
        <>
          {item.postFiles.length > 1 && (
            <View style={styles.imageCountContainer}>
              <Text style={styles.imageCountText}>
                {currentIndex + 1}/{item.postFiles.length}
              </Text>
            </View>
          )}
          <FlatList
            ref={flatListRef}
            data={item.postFiles}
            renderItem={renderItem}
            keyExtractor={file => file.id.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleMomentumScrollEnd}
            scrollEventThrottle={16}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig.current}
            showsVerticalScrollIndicator={false}
          />
          {item.postFiles.length > 1 && (
            <View style={styles.dotsContainer}>
              {item.postFiles.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    currentIndex === index ? styles.activeDot : styles.inactiveDot,
                  ]}
                />
              ))}
            </View>
          )}
        </>
      ) : (
        <View style={styles.emptyContainer} />
      )}
    </View>
  );
};

PostMedia.propTypes = {
  item: PropTypes.shape({
    postFiles: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.number,
        filePath: PropTypes.string,
      }),
    ),
  }).isRequired,
  carouselHeight: PropTypes.number.isRequired,
  currentIndex: PropTypes.number.isRequired,
  flatListRef: PropTypes.object.isRequired,
  viewabilityConfig: PropTypes.object.isRequired,
  openModal: PropTypes.func.isRequired,
  handleMomentumScrollEnd: PropTypes.func.isRequired,
};

export default PostMedia;
