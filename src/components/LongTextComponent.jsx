import { StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { TouchableOpacity } from 'react-native';

const LongTextComponent = ({ text }) => {
  const [showFullText, setShowFullText] = useState(false);

  const toggleTextVisibility = () => {
    setShowFullText(!showFullText);
  };

  const handleSeeLess = () => {
    setShowFullText(false);
  };

  return (
    <View style={{ paddingVertical: 5, paddingLeft: 10 }}>
      <Text style={styles.text} numberOfLines={showFullText ? undefined : 3}>
        {text}
      </Text>
      {text.length > 100 && (
        <TouchableOpacity onPress={showFullText ? handleSeeLess : toggleTextVisibility}>
          <Text style={{ color: '#00A2E8' }}>{showFullText ? 'See Less' : 'See More'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default LongTextComponent;

const styles = StyleSheet.create({
  text: {
    fontSize: 16,
    color: 'black',
    textAlign: 'left',
    fontFamily: 'Quicksand-SemiBold',
  },
});
