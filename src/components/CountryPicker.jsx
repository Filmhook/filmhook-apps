import { useContext, useEffect, useState } from 'react';
import { FlatList, Image, Modal, StyleSheet } from 'react-native';
import { Text, TouchableOpacity, View } from '../components/themed';
import { allCountries } from '../hooks/services';
import { ThemeContext } from '../theme/ThemeProvider';

const CountryPicker = ({ onSelect, placeholder }) => {
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [visible, setVisible] = useState(false);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await allCountries.fetchCountries();
        setCountries(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleSelect = country => {
    setSelectedCountry(country);
    setVisible(false);
    if (onSelect) onSelect(country);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.item} onPress={() => handleSelect(item)}>
      <Image source={{ uri: item.filePath }} style={styles.flag} />
      <Text style={styles.countryName}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <View>
      <TouchableOpacity style={[styles.selector, { backgroundColor: theme.backgroundColorSecondary }]} onPress={() => setVisible(true)}>
        {selectedCountry ? (
          <>
            <Image source={{ uri: selectedCountry.filePath }} style={styles.flag} />
            <Text style={styles.selectedText}>{selectedCountry.name}</Text>
          </>
        ) : (
          <Text style={styles.placeholder}>{placeholder}</Text>
        )}
      </TouchableOpacity>

      <Modal visible={visible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Select Country</Text>
          <FlatList
            data={countries}
            keyExtractor={item => item.id.toString()}
            renderItem={renderItem}
          />
          <TouchableOpacity style={styles.closeButton} onPress={() => setVisible(false)}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

export default CountryPicker;

const styles = StyleSheet.create({
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
  },
  placeholder: {
    fontSize: 16,
  },
  selectedText: {
    fontSize: 16,
    marginLeft: 8,
  },
  flag: {
    width: 28,
    height: 20,
    borderRadius: 3,
    marginRight: 8,
    resizeMode: 'cover',
  },
  modalContainer: {
    flex: 1,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  countryName: {
    fontSize: 16,
  },
  closeButton: {
    marginTop: 20,
    alignSelf: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#007BFF',
  },
  closeText: {
    fontSize: 16,
    color: "#fff"
  },
});
