import React, { useContext, useEffect, useState } from 'react';
import {
  BackHandler,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
} from 'react-native';
import { ThemeContext } from '../theme/ThemeProvider.jsx';
import { countries } from '../utils/data.js';
import { Text, TextInput, TouchableOpacity, View } from './themed/';

const MultiCountryPicker = ({ onSelect, placeholder = 'Select Countries', selectedCountries = [] }) => {
  const [visible, setVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState(selectedCountries);
  const theme = useContext(ThemeContext)
    useEffect(() => {
      if (!visible) return;

      const backAction = () => {
        setVisible(false);
        setSearchQuery('');
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

      return () => backHandler.remove();
    }, [visible]);


  const filteredCountries = countries.filter(country =>
    country.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleCountry = country => {
    const isSelected = selected.some(item => item.value === country.value);
    let updatedSelection;

    if (isSelected) {
      updatedSelection = selected.filter(item => item.value !== country.value);
    } else {
      updatedSelection = [...selected, country];
    }

    setSelected(updatedSelection);
  };

  const handleSelectAll = () => {
    if (selected.length === countries.length) {
      // Deselect all
      setSelected([]);
    } else {
      // Select all
      setSelected([...countries]);
    }
  };

  const handleDone = () => {
    setVisible(false);
    if (onSelect) onSelect(selected);
    setSearchQuery('');
  };

  const handleRemoveCountry = country => {
    const updatedSelection = selected.filter(item => item.value !== country.value);
    setSelected(updatedSelection);
    if (onSelect) onSelect(updatedSelection);
  };

  const renderSelectedChip = ({ item }) => (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{item.label}</Text>
      <TouchableOpacity onPress={() => handleRemoveCountry(item)}>
        <Text style={styles.removeIcon}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  const renderCountryItem = ({ item }) => {
    const isSelected = selected.some(country => country.value === item.value);

    return (
      <TouchableOpacity
        style={styles.item}
        onPress={() => toggleCountry(item)}
        activeOpacity={0.7}
      >
        <View style={styles.checkboxContainer}>
          <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
            {isSelected && <Text style={styles.checkboxTick}>✓</Text>}
          </View>
          <Text style={styles.countryName}>{item.label}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const isAllSelected = selected.length === countries.length;

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.selector} onPress={() => setVisible(true)}>
        <Text style={selected.length > 0 ? styles.selectorText : styles.placeholder}>
          {selected.length > 0
            ? `${selected.length} ${selected.length === 1 ? 'country' : 'countries'} selected`
            : placeholder}
        </Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>

      {selected.length > 0 && (
        <View style={styles.selectedContainer}>
          <FlatList
            data={selected}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={item => item.value}
            renderItem={renderSelectedChip}
            contentContainerStyle={styles.chipContainer}
          />
        </View>
      )}

      <Modal visible={visible} animationType="slide" transparent={false}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            {/* ✅ Back button */}
            <TouchableOpacity style={styles.backButton} onPress={() => {
              setVisible(false);
              setSearchQuery('');
            }}>
              <Text style={styles.backArrow}>‹</Text>
            </TouchableOpacity>

            <View style={styles.headerCenter}>
              <Text style={styles.modalTitle}>Select Countries</Text>
              <Text style={styles.selectedCount}>
                {selected.length} of {countries.length} selected
              </Text>
            </View>

            <TouchableOpacity
              style={styles.selectAllButton}
              onPress={handleSelectAll}
            >
              <Text style={styles.selectAllText}>
                {isAllSelected ? 'Deselect All' : 'Select All'}
              </Text>
            </TouchableOpacity>
          </View>


          <TextInput
            style={[styles.searchInput, { backgroundColor: theme.backgroundColorSecondary }]}
            placeholder="Search countries..."
            placeholderTextColor="gray"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <FlatList
            data={filteredCountries}
            keyExtractor={item => item.value}
            renderItem={renderCountryItem}
            contentContainerStyle={styles.listContent}
          />

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.clearButton]}
              onPress={() => {
                setSelected([]);
              }}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.doneButton]}
              onPress={handleDone}
            >
              <Text style={styles.doneButtonText}>Save and Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};


export default MultiCountryPicker;

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 8,
    padding: 12,
  },
  selectorText: {
    fontSize: 16,
  },
  placeholder: {
    fontSize: 16,
  },
  arrow: {
    fontSize: 12,
  },
  selectedContainer: {
    marginTop: 8,
  },
  chipContainer: {
    paddingVertical: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  chipText: {
    fontSize: 14,
    marginRight: 6,
    color: "#fff"
  },
  removeIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: "#fff"
  },
  modalContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingTop: Platform.OS === 'ios' ? 54 : 16, // ✅ safe area for iOS notch

  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  selectedCount: {
    fontSize: 14,
    marginTop: 4,
  },
  selectAllButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  selectAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  searchInput: {
    margin: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 8,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  item: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#d0d0d0',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  checkboxTick: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  countryName: {
    fontSize: 16,
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: '#f0f0f0',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  doneButton: {
    backgroundColor: '#007AFF',
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  backButton: {
    padding: 8,
    marginRight: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrow: {
    fontSize: 36,
    color: '#007AFF',
    lineHeight: 36,
    fontWeight: '300',
  },
  headerCenter: {
    flex: 1,
    paddingHorizontal: 8,
  },

});
