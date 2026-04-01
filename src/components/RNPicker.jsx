import React, { useContext, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Modal,
  StyleSheet
} from 'react-native';
import { Text, TextInput, TouchableOpacity, View } from '../components/themed';
import { ThemeContext } from '../theme/ThemeProvider';

const { height: screenHeight } = Dimensions.get('window');

const RNPicker = ({
  data = [],
  placeholder = 'Select items...',
  selectedItems = [],
  onSelectionChange,
  displayKey = 'label',
  valueKey = 'value',
  searchable = false,
  maxHeight = 200,
  containerStyle,
  dropdownStyle,
  itemStyle,
  selectedItemStyle,
  placeholderStyle,
  searchInputStyle,
  checkboxColor = '#007AFF',
  disabled = false,
  multiline = true,
  showSelectedCount = true,
  closeOnSelect = false,
  multiple = true,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const buttonRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
    positionedAbove: false,
  });
  const theme = useContext(ThemeContext);

  // Filter data based on search text
  const filteredData = data.filter(item =>
    item[displayKey]?.toLowerCase().includes(searchText.toLowerCase()),
  );

  // Helper function to check if item is selected
  const isItemSelected = item => {
    return selectedItems.some(selectedItem => selectedItem[valueKey] === item[valueKey]);
  };

  // Handle item selection - Always returns full objects
  const handleItemPress = item => {
    let newSelectedItems;

    if (multiple) {
      // Multiple selection logic
      if (isItemSelected(item)) {
        // Remove item if already selected
        newSelectedItems = selectedItems.filter(
          selectedItem => selectedItem[valueKey] !== item[valueKey],
        );
      } else {
        // Add item if not selected
        newSelectedItems = [...selectedItems, item];
      }
    } else {
      // Single selection logic
      if (isItemSelected(item)) {
        // Deselect if already selected
        newSelectedItems = [];
      } else {
        // Select only this item
        newSelectedItems = [item];
      }
      // Always close dropdown for single selection
      setIsVisible(false);
    }

    onSelectionChange(newSelectedItems);

    if (closeOnSelect && newSelectedItems.length > 0 && multiple) {
      setIsVisible(false);
    }
  };

  // Get display text for selected items
  const getDisplayText = () => {
    if (selectedItems.length === 0) {
      return placeholder;
    }

    if (multiple) {
      if (showSelectedCount && selectedItems.length > 2) {
        return `${selectedItems.length} items selected`;
      }

      const selectedLabels = selectedItems.map(item => item[displayKey]).join(', ');
      return selectedLabels || placeholder;
    } else {
      // Single selection - show the selected item
      return selectedItems[0] ? selectedItems[0][displayKey] : placeholder;
    }
  };

  // Handle dropdown open with smart positioning
  const handleDropdownOpen = () => {
    if (disabled) return;

    buttonRef.current?.measure((fx, fy, width, height, px, py) => {
      // Calculate space below the button
      const spaceBelow = screenHeight - (py + height);

      // Check if dropdown would go off-screen (with buffer)
      const shouldPositionAbove = spaceBelow < maxHeight + 20;

      setDropdownPosition({
        top: shouldPositionAbove ? py - maxHeight - 5 : py + height + 5,
        left: px,
        width: width,
        positionedAbove: shouldPositionAbove,
      });
    });
    setIsVisible(true);
    setSearchText('');
  };

  // Render dropdown item
  const renderItem = ({ item }) => {
    const isSelected = isItemSelected(item);

    return (
      <TouchableOpacity
        style={[
          styles.dropdownItem,
          itemStyle,
          isSelected && [styles.selectedItem, selectedItemStyle],
        ]}
        onPress={() => handleItemPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.itemContainer}>
          <Text style={[styles.itemText, isSelected && styles.selectedItemText]} numberOfLines={1}>
            {item[displayKey]}
          </Text>

          {/* Show checkbox for multiple selection, radio-style indicator for single */}
          {multiple ? (
            <View style={[styles.checkbox, { borderColor: checkboxColor }]}>
              {isSelected && (
                <View style={[styles.checkboxInner, { backgroundColor: checkboxColor }]} />
              )}
            </View>
          ) : (
            <View style={[styles.radioButton, { borderColor: checkboxColor }]}>
              {isSelected && (
                <View style={[styles.radioButtonInner, { backgroundColor: checkboxColor }]} />
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableOpacity
        ref={buttonRef}
        style={[styles.dropdownButton, { backgroundColor: theme.backgroundColorSecondary, borderColor: theme.color }, disabled && styles.disabledButton]}
        onPress={handleDropdownOpen}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.buttonText,
            selectedItems.length === 0 && [styles.placeholder, placeholderStyle],
          ]}
          numberOfLines={multiline ? undefined : 1}
        >
          {getDisplayText()}
        </Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>

      <Modal
        visible={isVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsVisible(false)}
        >
          <View
            style={[
              styles.dropdownContainer,
              dropdownStyle,
              {
                top: dropdownPosition.top,
                left: dropdownPosition.left,
                width: dropdownPosition.width,
                maxHeight: maxHeight,
              },
            ]}
          >
            {searchable && (
              <TextInput
                style={[styles.searchInput, searchInputStyle,]}
                placeholder="Search..."
                value={searchText}
                onChangeText={setSearchText}
                autoFocus={false}
                placeholderTextColor="gray"
              />
            )}

            <FlatList
              data={filteredData}
              renderItem={renderItem}
              keyExtractor={(item, index) => `${item[valueKey]}_${index}`}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
            />

            {filteredData.length === 0 && (
              <Text style={styles.noDataText}>
                {searchText ? 'No matching items found' : 'No data available'}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 5,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderRadius: 8,
    padding: 16,
    textAlign: 'center',
  },
  disabledButton: {
    backgroundColor: '#f5f5f5',
    opacity: 0.6,
  },
  buttonText: {
    flex: 1,
    fontSize: 16,
    marginRight: 8,
  },
  placeholder: {
  },
  arrow: {
    fontSize: 12,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
  },
  dropdownContainer: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginTop: -24,
  },
  searchInput: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: 'black',
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedItem: {
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemText: {
    flex: 1,
    fontSize: 16,
  },
  selectedItemText: {
    fontWeight: '600',
    color: '#007AFF',
  },
  // Checkbox styles for multiple selection
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxInner: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  // Radio button styles for single selection
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  noDataText: {
    textAlign: 'center',
    padding: 20,
    fontSize: 16,
  },
});

export default RNPicker;
