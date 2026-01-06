import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { Text, TouchableOpacity } from '../components/themed';

const TruncateText = ({
  text,
  maxLength,
  fontSize = responsiveFontSize(1.2),
  clickable = true,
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

  if (!clickable) return textElement;

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={handlePress} themed={false}>
      {textElement}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  style: {
    fontWeight: '500',
  },
});

export default TruncateText;
