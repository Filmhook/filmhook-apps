import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text, View } from '../components/themed';

import globals from '../styles/globalStyles';

const LongTextComponent = ({ text }) => {
  const [showFullText, setShowFullText] = useState(false);

  const toggleTextVisibility = () => {
    setShowFullText(!showFullText);
  };

  const handleSeeLess = () => {
    setShowFullText(false);
  };

  return (
    <View style={styles.view}>
      <Text style={styles.text} numberOfLines={showFullText ? undefined : 3}>
        {text}
      </Text>
      {text.length > 100 && (
        <Pressable onPress={showFullText ? handleSeeLess : toggleTextVisibility} themed={false}>
          <Text style={globals.colorPrimary}>{showFullText ? 'See Less' : 'See More'}</Text>
        </Pressable>
      )}
    </View>
  );
};

export default LongTextComponent;

const styles = StyleSheet.create({
  view: { paddingVertical: 5, paddingLeft: 10 },
  text: {
    fontSize: 16,
    textAlign: 'left',
  },
});
