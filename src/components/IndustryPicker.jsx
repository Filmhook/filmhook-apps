import React, { useContext, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  StyleSheet,
  ToastAndroid
} from 'react-native';
import { Text, TouchableOpacity, View } from '../components/themed';
import { ThemeContext } from '../theme/ThemeProvider';
import { allCountries } from './../hooks/services';

const IndustryPicker = ({ countryId, onSelect }) => {
  const [industries, setIndustries] = useState([]);
  const [selectedIndustries, setSelectedIndustries] = useState([]);
  const [visible, setVisible] = useState(false);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    if (!countryId) return;
    const fetchData = async () => {
      try {
        const data = await allCountries.fetchIndustryById(countryId);
        setIndustries(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, [countryId]);

  const toggleSelection = industry => {
    let updated;
    if (selectedIndustries.find(i => i.id === industry.id)) {
      updated = selectedIndustries.filter(i => i.id !== industry.id);
    } else {
      updated = [...selectedIndustries, industry];
    }
    setSelectedIndustries(updated);
    if (onSelect) onSelect(updated);
  };

  const renderItem = ({ item }) => {
    const isSelected = selectedIndustries.some(i => i.id === item.id);
    return (
      <TouchableOpacity style={styles.item} onPress={() => toggleSelection(item)}>
        <View style={[styles.checkbox, isSelected && styles.checkedBox]}>
          {isSelected && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={styles.industryName}>{item.industryName}</Text>
      </TouchableOpacity>
    );
  };

  const chooseIndustries = () => {
    if (industries.length !== 0) {
      setVisible(true);
    } else {
      ToastAndroid.show('Please select a country first', ToastAndroid.SHORT);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColorSecondary }]}>
      <TouchableOpacity
        style={selectedIndustries.length > 0 ? null : styles.selector}
        onPress={chooseIndustries}
      >
        {selectedIndustries.length > 0 ? (
          <View >
            {selectedIndustries.map(i => (
              <View key={i.id} style={[styles.selectedBox, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Image
                  source={i.iconFilePath ? { uri: i.iconFilePath } : null}
                  style={styles.iconStyles}
                />
                <Text style={styles.stateCode}>{i.stateCode ? i.stateCode : null}</Text>
                <Text style={styles.selectedText}>{i.industryName}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.placeholder}>Select Industries</Text>
        )}
      </TouchableOpacity>

      <Modal visible={visible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Select Industries</Text>
          <FlatList
            data={industries}
            keyExtractor={item => item.id.toString()}
            renderItem={renderItem}
          />
          <TouchableOpacity style={styles.closeButton} onPress={() => setVisible(false)}>
            <Text style={styles.closeText}>Done</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

export default IndustryPicker;

const styles = StyleSheet.create({
  container: { flexGrow: 1, marginBottom: 30 },
  selector: {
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
  },
  modalContainer: {
    flex: 1,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: 'black',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  industryName: {
    fontSize: 16,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: '#aaa',
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  checkedBox: {
    backgroundColor: '#007BFF',
    borderColor: '#007BFF',
  },
  checkmark: {
    color: '#fff',
    fontWeight: 'bold',
  },
  closeButton: {
    marginTop: 20,
    alignSelf: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#007BFF',
  },
  selectedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginVertical: 4,
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
  },
  closeText: {
    color: '#fff',
    fontSize: 16,
  },
  iconStyles: {
    width: 50,
    height: 50,
    resizeMode: 'center',
    borderRadius: 99,
    position: 'relative',
  },
  stateCode: {
    position: 'absolute',
    left: 20,
    bottom: 8,
    backgroundColor: '#001adc',
    paddingHorizontal: 6,
    borderRadius: 4,
  },
});
