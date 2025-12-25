import { Pressable, StyleSheet, Text, View } from 'react-native';
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions';

const RadioButton = ({ label, value, selectedOption, onSelect, color }) => (
    <Pressable style={styles.radioButtonContainer} onPress={() => onSelect(value)}>
        <Text style={[styles.radioText, { color: color }]}>{label}</Text>
        <View style={[styles.radioCircle, { borderColor: color }]}>
            {selectedOption === value && <View style={styles.selectedRb} />}
        </View>
    </Pressable>
);

export default RadioButton

const styles = StyleSheet.create({
    radioGroup: {
        marginBottom: responsiveHeight(4),
    },
    radioButtonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: responsiveHeight(2),
    },
    radioText: {
        fontSize: responsiveFontSize(2),
        color: '#333',
        flex: 1,
    },
    radioCircle: {
        height: 20,
        width: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#333',
        alignItems: 'center',
        justifyContent: 'center',
    },
    selectedRb: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#00A2E8',
    },
})