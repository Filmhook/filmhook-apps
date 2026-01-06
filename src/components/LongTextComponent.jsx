import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
        <TouchableOpacity onPress={showFullText ? handleSeeLess : toggleTextVisibility}>
          <Text style={globals.colorPrimary}>{showFullText ? 'See Less' : 'See More'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default LongTextComponent;

const styles = StyleSheet.create({
  view: { paddingVertical: 5, paddingLeft: 10 },
  text: {
    fontSize: 16,
    color: 'black',
    textAlign: 'left',
    fontFamily: 'Quicksand-SemiBold',
  },
});
