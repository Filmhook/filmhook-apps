import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { responsiveFontSize, responsiveWidth } from 'react-native-responsive-dimensions';

const TruncateText = ({
  text,
  maxLength,
  fontSize = responsiveFontSize(1.2),
  clickable = true, // ✅ NEW PROP
}) => {
  const [isTruncated, setIsTruncated] = useState(true);

  const handlePress = () => {
    if (!clickable) return; // ✅ block press when disabled
    setIsTruncated(!isTruncated);
  };

  if (text === undefined || text === null) return null;

  const shouldTruncate = text.length > maxLength;
  const displayText = isTruncated && shouldTruncate ? `${text.substring(0, maxLength)}...` : text;

  const textElement = <Text style={[styles.style, { fontSize }]}>{displayText}</Text>;

  // ✅ When not clickable → return plain Text
  if (!clickable) return textElement;

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={handlePress}>
      {textElement}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  style: {
    fontWeight: '500',
    color: 'black',
    width: responsiveWidth(55),
  },
});

export default TruncateText;
