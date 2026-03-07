import FontAwesome from '@react-native-vector-icons/fontawesome';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  ToastAndroid
} from 'react-native';
import { AuditionServices } from '../../../src/hooks/services';
import { emitCartCountUpdate, getUserId } from '../../../src/utils/utils';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from '../../constants/assetsImports';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import Counter from './Counter';

const ViewCart = () => {
  const [selectedItems, setSelectedItems] = useState([]);
  const [counters, setCounters] = useState({});
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  const navigation = useNavigation();
  const route = useRoute();
  const { companyId, companyName } = route.params || {};
  const theme = useContext(ThemeContext);

  // --- API Actions ---
  const deleteAll = useCallback(async () => {
    Alert.alert(
      'Delete All Items',
      'Are you sure you want to delete all items from your cart?',
      [
        {
          text: 'Cancel',
          onPress: () => console.log('Delete cancelled'),
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: async () => {
            try {
              const userId = await getUserId();
              const response = await AuditionServices.deleteAllItems(userId, companyId);
              if (response.data.status === 1) {
                setCartItems([]);
                setCounters({});
                setSelectedItems([]);
                emitCartCountUpdate(0);
                ToastAndroid.show('All items deleted successfully!', ToastAndroid.SHORT);
              } else {
                ToastAndroid.show('Failed to delete items', ToastAndroid.SHORT);
              }
            } catch (error) {
              console.error('Delete Error:', error);
              ToastAndroid.show('Error deleting items', ToastAndroid.SHORT);
            }
          },
          style: 'destructive',
        },
      ],
      { cancelable: false },
    );
  }, [companyId]);

  const deleteSelectedItems = async () => {
    if (selectedItems.length === 0) {
      ToastAndroid.show('No items selected', ToastAndroid.SHORT);
      return;
    }
    Alert.alert('Delete Selected Items', 'Are you sure you want to delete the selected items?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'OK',
        style: 'destructive',
        onPress: async () => {
          try {
            const userId = await getUserId();
            const csvIds = selectedItems.join(',');
            const response = await AuditionServices.deleteCartItems(userId, companyId, csvIds);
            if (response.data.status === 1) {
              setCartItems(prev =>
                prev.filter(item => !selectedItems.includes(item.subProfessionId)),
              );
              const updatedCounters = { ...counters };
              selectedItems.forEach(id => delete updatedCounters[id]);
              setCounters(updatedCounters);
              setSelectedItems([]);
              emitCartCountUpdate(0);
              ToastAndroid.show('Selected items deleted!', ToastAndroid.SHORT);
            } else {
              ToastAndroid.show('Failed to delete items', ToastAndroid.SHORT);
            }
          } catch (error) {
            console.error('Delete Selected Error:', error);
            ToastAndroid.show('Error deleting selected items', ToastAndroid.SHORT);
          }
        },
      },
    ]);
  };

  // --- Data Load ---
  useEffect(() => {
    const loadCartData = async () => {
      setLoading(true);
      try {
        const userId = await getUserId();
        const cartResponse = await AuditionServices.getCartItems(userId, companyId);
        setCartItems(cartResponse);

        const updatedCounters = {};
        const selectedFromCart = [];
        cartResponse.forEach(item => {
          if (item.count > 0) {
            updatedCounters[item.subProfessionId] = item.count;
            selectedFromCart.push(item.subProfessionId);
          }
        });
        setCounters(updatedCounters);
        setSelectedItems(selectedFromCart);
        const totalCount = getTotalItemCountFromData(updatedCounters, selectedFromCart);
        emitCartCountUpdate(totalCount);
      } catch (error) {
        console.error('Error loading cart data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadCartData();
  }, [companyId]);

  const getTotalItemCountFromData = (countersData, selectedData) => {
    return selectedData.reduce((total, id) => total + (countersData[id] || 0), 0);
  };

  useEffect(() => {
    setSelectedItems(prev => prev.filter(itemId => counters[itemId] > 0));
  }, [counters]);

  // --- Cart state logic ---
  const updateCounter = (id, value) => {
    setCounters(prev => ({
      ...prev,
      [id]: value,
    }));
    if (value > 0) {
      setSelectedItems(prev => {
        if (!prev.includes(id)) {
          return [...prev, id];
        }
        return prev;
      });
    } else if (value === 0) {
      setSelectedItems(prev => prev.filter(itemId => itemId !== id));
    }
  };

  const handleSelectThis = id => {
    if (counters[id] === 0) return;
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    const selectableItems = filteredCartItems.filter(
      item => (counters[item.subProfessionId] || 0) > 0,
    );
    const selectableIds = selectableItems.map(item => item.subProfessionId);
    setSelectedItems(selectableIds);
  };

  const handleDeselectAll = () => {
    setSelectedItems([]);
  };

  const getValidSelectedCount = () => {
    return selectedItems.filter(id => counters[id] > 0).length;
  };

  const getTotalItemCount = useCallback(() => {
    return selectedItems.reduce(
      (total, id) => total + (counters[id] || 0),
      0
    );
  }, [selectedItems, counters]);

  useEffect(() => {
    const totalCount = getTotalItemCount();
    emitCartCountUpdate(totalCount);
  }, [getTotalItemCount]);

  // --- Save/Continue actions ---
  const saveSelectedRoles = async () => {
    const selectedRoles = cartItems.filter(
      role => selectedItems.includes(role.subProfessionId) && counters[role.subProfessionId] > 0,
    );

    if (selectedRoles.length === 0) {
      return false;
    }

    try {
      const userId = await getUserId();
      if (!userId || !companyId) {
        ToastAndroid.show('Missing required information', ToastAndroid.LONG);
        return false;
      }
      const results = await Promise.allSettled(
        selectedRoles.map(role =>
          AuditionServices.saveCartAudition(
            userId,
            companyId,
            role.subProfessionId,
            counters[role.subProfessionId],
          ),
        ),
      );
      const failures = results.filter(r => r.status === 'rejected');
      if (failures.length > 0) {
        ToastAndroid.show(`${failures.length} items failed to save`, ToastAndroid.LONG);
        return false;
      }
      const totalCount = getTotalItemCount();
      emitCartCountUpdate(totalCount);
      return true;
    } catch (error) {
      ToastAndroid.show('Failed to save to cart', ToastAndroid.LONG);
      return false;
    }
  };

  const handleUpdateCart = async () => {
    const success = await saveSelectedRoles();
    if (success) {
      ToastAndroid.show('Cart updated successfully!', ToastAndroid.LONG);
    }
  };

  const handleContinue = async () => {
    const saved = await saveSelectedRoles();
    if (!saved) return;

    const selectedRoles = cartItems.filter(
      role => selectedItems.includes(role.subProfessionId) && counters[role.subProfessionId] > 0,
    );

    const rolesWithCounts = selectedRoles.map(role => ({
      ...role,
      count: counters[role.subProfessionId] || 0,
    }));

    const selectedCounters = {};
    selectedRoles.forEach(role => {
      selectedCounters[role.subProfessionId] = counters[role.subProfessionId] || 0;
    });

    navigation.navigate('ChooseCountry', {
      roles: rolesWithCounts,
      counters: selectedCounters,
      totalSelectedCount: selectedRoles.length,
      roleCounts: selectedRoles.reduce((acc, role) => {
        acc[role.subProfessionName] = counters[role.subProfessionId] || 0;
        return acc;
      }, {}),
      companyId,
      companyName,
    });
  };

  const filteredCartItems = cartItems.filter(
    item =>
      item.subProfessionName.toLowerCase().includes(searchText.toLowerCase()) ||
      (item.shortCharacters &&
        item.shortCharacters.toLowerCase().includes(searchText.toLowerCase())),
  );

  // --- Added Logic: areAllSelected ---
  const areAllSelected =
    filteredCartItems.length > 0 &&
    filteredCartItems.every(
      item =>
        selectedItems.includes(item.subProfessionId) && (counters[item.subProfessionId] || 0) > 0,
    );

  // --- UI Early return ---
  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#00a2e8" />
      </View>
    );
  }

  return (
    <View style={globals.flex_1}>
      <FlatList
        data={filteredCartItems}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View style={styles.row}>
                <Text style={styles.headerText}>View Cart</Text>
              </View>
              <View style={styles.w45}>
                <TextInput
                  style={styles.search}
                  placeholder="Search cart"
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholderTextColor="black"
                />
              </View>
            </View>

            {/* ✅ NEW: Select All / Deselect All Row */}
            {filteredCartItems.length > 0 && (
              <View style={styles.actionRow}>
                {areAllSelected ? (
                  <TouchableOpacity onPress={handleDeselectAll}>
                    <Text style={styles.actionText}>Deselect All</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={handleSelectAll}>
                    <Text style={styles.actionText}>Select All</Text>
                  </TouchableOpacity>
                )}

                {selectedItems.length > 0 && (
                  <TouchableOpacity onPress={areAllSelected ? deleteAll : deleteSelectedItems}>
                    <FontAwesome name="trash-o" size={30} color="red" />
                  </TouchableOpacity>
                )}
              </View>
            )}

            {filteredCartItems.length === 0 && !loading && (
              <View style={styles.emptyCart}>
                <Text style={styles.emptyCartText}>Your cart is empty</Text>
              </View>
            )}
          </>
        }
        renderItem={({ item }) => {
          const isCounterZero = counters[item.subProfessionId] === 0;
          const isSelected = selectedItems.includes(item.subProfessionId) && !isCounterZero;
          const currentCount = counters[item.subProfessionId] || 0;
          return (
            <View
              style={[
                styles.row,
                styles.style2,
                {
                  opacity: isCounterZero ? 0.5 : 1,
                }
              ]}
            >
              <TouchableOpacity
                style={styles.w10}
                onPress={() => handleSelectThis(item.subProfessionId)}
                disabled={isCounterZero}
              >
                {isSelected ? (
                  <View style={styles.emptyCircle}>
                    <Ionicons name="checkmark-circle" size={24} color={theme.color} />
                  </View>
                ) : (
                  <View style={[styles.emptyCircle, isCounterZero && styles.disabledCircle]} />
                )}
              </TouchableOpacity>
              <View
                style={[
                  styles.card,
                  isCounterZero && styles.disabledCard,
                  currentCount > 0 && styles.highlightedCard,
                  { backgroundColor: theme.backgroundColorSecondary }
                ]}
              >
                <View style={styles.iconContainer}>
                  <Image
                    source={
                      item.iconFilePath
                        ? { uri: item.iconFilePath }
                        : Images.directorImage
                    }
                    style={styles.image}
                  />
                  <Text style={styles.iconLabel}>{item.shortCharacters}</Text>
                </View>
                <Text
                  style={[styles.subProfessionContainer, {
                    color: isCounterZero ? '#999' : theme.color,
                    fontWeight: currentCount > 0 ? 'bold' : 'normal',
                  }]}
                >
                  {item.subProfessionName}
                </Text>
                <Counter
                  value={currentCount}
                  onValueChange={value => updateCounter(item.subProfessionId, value)}
                />
              </View>
            </View>
          );
        }}
        keyExtractor={item => item.subProfessionId.toString()}
      />

      <View style={styles.cartActionButtons}>
        <TouchableOpacity
          style={[styles.continueBtn, getValidSelectedCount() === 0 && styles.disabledBtn]}
          onPress={handleUpdateCart}
          disabled={getValidSelectedCount() === 0}
        >
          <Text style={[styles.btnText, getValidSelectedCount() === 0 && styles.disabledBtnText]}>
            Update Cart
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.continueBtn, getValidSelectedCount() === 0 && styles.disabledBtn]}
          onPress={handleContinue}
          disabled={getValidSelectedCount() === 0}
        >
          <Text style={[styles.btnText, getValidSelectedCount() === 0 && styles.disabledBtnText]}>
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  image: { width: 30, height: 30 },
  w10: { width: '10%' },
  w45: { width: '45%' },
  style2: {
    justifyContent: 'flex-start',
    gap: 0,
    paddingHorizontal: 16,
  },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cartActionButtons: { paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', gap: 5 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#9e9e9e',
    paddingHorizontal: 16,
    paddingVertical: 5,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  actionText: {
    color: '#00a2e8',
    fontWeight: '600',
    fontSize: 16,
  },
  card: {
    borderWidth: 2,
    borderColor: 'black',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginVertical: 5,
    width: '90%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyCircle: {
    width: 25,
    height: 25,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'black',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueBtn: {
    backgroundColor: '#00a2e8',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    width: '50%',
  },
  btnText: {
    fontWeight: 'bold',
    fontSize: 17,
  },
  search: {
    borderWidth: 2,
    borderColor: 'lightgray',
    height: 40,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: "white"
  },
  iconContainer: {
    position: 'relative',
    width: '10%',
  },
  iconLabel: {
    backgroundColor: '#424242',
    borderRadius: 4,
    position: 'absolute',
    bottom: -10,
    fontSize: 10,
    paddingHorizontal: 4,
  },
  disabledCircle: {
    borderColor: '#ccc',

  },
  disabledCard: {
    borderColor: '#ccc',

  },
  highlightedCard: {
    borderColor: '#00a2e8',

    borderWidth: 3,
  },
  disabledBtn: {
    backgroundColor: '#ccc',
  },
  disabledBtnText: {
    color: '#666',
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyCartText: {
    fontSize: 18,
    fontStyle: 'italic',
  },
});

export default ViewCart;
