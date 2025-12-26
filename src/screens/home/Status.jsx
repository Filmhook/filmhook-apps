import { useRoute } from '@react-navigation/native';
import React from 'react';
import { Text, View } from 'react-native';

const Status = () => {
  const route = useRoute();
  const { storyMedia } = route.params;
  console.log(storyMedia, 'Story Media');
  return (
    <View>
      <Text>Status</Text>
      {storyMedia.map(e => {
        return (
          <>
            <Text>{e.category}</Text>
            <Text>{e.description}</Text>
            <Text>{e.storyId}</Text>
            <Text>{e.viewCount}</Text>
            <Text>{e.createdOn}</Text>
          </>
        );
      })}
    </View>
  );
};

export default Status;
