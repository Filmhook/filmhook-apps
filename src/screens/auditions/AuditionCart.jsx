import { useEffect, useState, useCallback } from 'react'; // ✅ Add useCallback
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Image,
  ActivityIndicator,
  ToastAndroid,
} from 'react-native';
import UserCart from '../../assets/user-cart-icon__1';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { AuditionServices } from '../../../src/hooks/services';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native'; // ✅ Add useFocusEffect
import Counter from './Counter';
import { getUserId, CART_EVENTS } from '../../../src/utils/utils';
import { DeviceEventEmitter } from 'react-native';
import { tr } from 'rn-emoji-keyboard';
import { Images } from '../../constants/assetsImports';

const AuditionCart = () => {
  const [selectedItems, setSelectedItems] = useState([]);
  const [roles, setRoles] = useState([]);
  const [counters, setCounters] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [externalCartCount, setExternalCartCount] = useState(0);

  const navigation = useNavigation();
  const route = useRoute();
  const { companyId, companyName } = route.params;

  // ✅ Define fetchCartCount before using it in useFocusEffect
  const fetchCartCount = useCallback(async () => {
    try {
      const userId = await getUserId();
      const cartResponse = await AuditionServices.getCartItems(userId, companyId);

      const totalCount = cartResponse.reduce((total, item) => {
        return total + (item.count || 0);
      }, 0);

      console.log('📊 Initial cart count from server:', totalCount);
      setExternalCartCount(totalCount);
    } catch (error) {
      console.error('Error fetching cart count:', error);
    }
  }, [companyId]);

  // ✅ ALL HOOKS MUST BE AT THE TOP - useFocusEffect here
  useFocusEffect(
    useCallback(() => {
      console.log('🔄 AuditionCart focused - refreshing cart count');
      fetchCartCount();
    }, [fetchCartCount]),
  );

  // ✅ Listen for real-time updates
  useEffect(() => {
    const listener = DeviceEventEmitter.addListener(CART_EVENTS.UPDATE_CART_COUNT, totalCount => {
      console.log('📢 Received cart count update:', totalCount);
      setExternalCartCount(totalCount);
    });

    return () => {
      listener.remove();
    };
  }, []);

  // Fetch roles
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const rolesResponse = await AuditionServices.fetchAuditionRoles();
        setRoles(rolesResponse);

        const zeroedCounters = {};
        rolesResponse.forEach(role => {
          zeroedCounters[role.id] = 0;
        });

        setCounters(zeroedCounters);
      } catch (error) {
        console.error('Error loading ', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Clean up selectedItems whenever counters change
  useEffect(() => {
    setSelectedItems(prev => prev.filter(itemId => counters[itemId] > 0));
  }, [counters]);

  // ✅ NOW define all your regular functions AFTER all hooks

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

  const getValidSelectedCount = () => {
    return selectedItems.filter(id => counters[id] > 0).length;
  };

  const getTotalItemCount = () => {
    const localCount = selectedItems.reduce((total, id) => total + (counters[id] || 0), 0);

    if (localCount > 0 && externalCartCount > 0) {
      return Math.max(localCount, externalCartCount);
    }

    return externalCartCount > 0 ? externalCartCount : localCount;
  };

  const filteredRoles = roles.filter(
    role =>
      role.subProfessionName.toLowerCase().includes(searchText.toLowerCase()) ||
      (role.shortCharacters &&
        role.shortCharacters.toLowerCase().includes(searchText.toLowerCase())),
  );

  const saveSelectedRoles = async () => {
    const selectedRoles = roles.filter(
      role => selectedItems.includes(role.id) && counters[role.id] > 0,
    );

    if (selectedRoles.length === 0) {
      console.log('No roles selected');
      return false;
    }

    try {
      setLoading(true);
      const userId = await getUserId();

      await Promise.all(
        selectedRoles.map(role =>
          AuditionServices.saveCartAudition(userId, companyId, role.id, counters[role.id]),
        ),
      );
      setLoading(false);
      console.log('Saved roles successfully', selectedRoles);
      return true;
    } catch (error) {
      console.error('Error saving roles:', error);
      setLoading(false);
      return false;
    }
  };

  const handleAddToCart = async () => {
    const success = await saveSelectedRoles();
    if (success) {
      ToastAndroid.show('Successfully added to cart!', ToastAndroid.LONG);
      await fetchCartCount();
    }
  };

  const handleContinue = async () => {
    const saved = await saveSelectedRoles();
    if (!saved) return;

    const selectedRoles = roles.filter(
      role => selectedItems.includes(role.id) && counters[role.id] > 0,
    );

    const rolesWithCounts = selectedRoles.map(role => ({
      ...role,
      count: counters[role.id] || 0,
    }));

    const selectedCounters = {};
    selectedRoles.forEach(role => {
      selectedCounters[role.id] = counters[role.id] || 0;
    });

    navigation.navigate('ChooseCountry', {
      roles: rolesWithCounts,
      counters: selectedCounters,
      totalSelectedCount: selectedRoles.length,
      roleCounts: selectedRoles.reduce((acc, role) => {
        acc[role.subProfessionName] = counters[role.id] || 0;
        return acc;
      }, {}),
      companyId,
      companyName,
    });
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#00a2e8" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={filteredRoles}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View style={styles.row}>
                <Text style={styles.headerText}>Customize Team</Text>
              </View>
              <View style={{ width: '45%' }}>
                <TextInput
                  style={styles.search}
                  placeholder="Search"
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholderTextColor="black"
                />
              </View>
              <TouchableOpacity
                style={styles.row}
                onPress={() => {
                  const cartRolesWithCounts = roles
                    .filter(role => selectedItems.includes(role.id) && counters[role.id] > 0)
                    .map(role => ({
                      ...role,
                      count: counters[role.id] || 0,
                    }));

                  const selectedCounters = {};
                  cartRolesWithCounts.forEach(role => {
                    selectedCounters[role.id] = counters[role.id] || 0;
                  });

                  navigation.navigate('ViewCart', {
                    roles: cartRolesWithCounts,
                    counters: selectedCounters,
                    companyId: companyId,
                    companyName: companyName,
                  });
                }}
              >
                <View style={styles.iconBg}>
                  <UserCart size={30} />
                  <Text style={styles.badge2}>{getTotalItemCount()}</Text>
                </View>
              </TouchableOpacity>
            </View>
          </>
        }
        renderItem={({ item }) => {
          const isCounterZero = counters[item.id] === 0;
          const isSelected = selectedItems.includes(item.id) && !isCounterZero;
          const currentCount = counters[item.id] || 0;

          return (
            <View
              style={[
                styles.row,
                {
                  justifyContent: 'flex-start',
                  gap: 0,
                  paddingHorizontal: 16,
                  opacity: isCounterZero ? 0.5 : 1,
                },
              ]}
            >
              <TouchableOpacity
                style={{ width: '10%' }}
                onPress={() => handleSelectThis(item.id)}
                disabled={isCounterZero}
              >
                {isSelected ? (
                  <View style={styles.emptyCircle}>
                    <IonIcons name="checkmark-circle" size={24} color="#000" />
                  </View>
                ) : (
                  <View style={[styles.emptyCircle, isCounterZero && styles.disabledCircle]} />
                )}
              </TouchableOpacity>
              <View
                style={[
                  styles.card,
                  isCounterZero && styles.disabledCard,
                  currentCount > 1 && styles.highlightedCard,
                ]}
              >
                <View style={styles.iconContainer}>
                  <Image
                    source={
                      item.iconFilePath
                        ? { uri: item.iconFilePath }
                        : Images.directorImage
                    }
                    style={{ width: 30, height: 30 }}
                  />
                  <Text style={styles.iconLabel}>{item.shortCharacters}</Text>
                </View>
                <Text
                  style={{
                    fontSize: 14,
                    color: isCounterZero ? '#999' : 'black',
                    width: '60%',
                    fontWeight: currentCount > 1 ? 'bold' : 'normal',
                  }}
                >
                  {item.subProfessionName}
                </Text>
                <Counter
                  value={currentCount}
                  onValueChange={value => updateCounter(item.id, value)}
                />
              </View>
            </View>
          );
        }}
        keyExtractor={item => item.id.toString()}
      />
      <View style={{ paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', gap: 5 }}>
        <TouchableOpacity
          style={[styles.continueBtn, getValidSelectedCount() === 0 && styles.disabledBtn]}
          onPress={handleAddToCart}
          disabled={getValidSelectedCount() === 0}
        >
          <Text style={[styles.btnText, getValidSelectedCount() === 0 && styles.disabledBtnText]}>
            Add To Cart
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
  header: {
    backgroundColor: '#757575',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#9e9e9e',
    paddingHorizontal: 16,
    paddingVertical: 5,
  },
  headerText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  iconBg: {
    backgroundColor: '#eaebfc',
    width: 40,
    height: 40,
    borderRadius: 99,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
  },
  search: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: 'lightgray',
    height: 40,
    color: 'black',
  },
  badge2: {
    position: 'absolute',
    top: -5,
    right: -5,
    fontSize: 16,
    backgroundColor: 'white',
    paddingHorizontal: 5,
    color: '#00a2e8',
    fontWeight: 'bold',
    borderRadius: 99,
  },
  iconContainer: {
    position: 'relative',
    width: '10%',
    backgroundColor: '#eaebfc',
  },
  iconLabel: {
    backgroundColor: '#424242',
    color: '#fff',
    borderRadius: 4,
    position: 'absolute',
    bottom: -10,
    fontSize: 10,
    paddingHorizontal: 4,
  },
  disabledCircle: {
    borderColor: '#ccc',
    backgroundColor: '#f5f5f5',
  },
  disabledCard: {
    borderColor: '#ccc',
    backgroundColor: '#f9f9f9',
  },
  // NEW STYLES
  highlightedCard: {
    borderColor: '#00a2e8',
    backgroundColor: '#f0f8ff',
    borderWidth: 3,
  },
  countBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  inlineCount: {
    color: '#00a2e8',
    fontWeight: 'bold',
    fontSize: 12,
  },
  totalCountText: {
    color: '#00a2e8',
    fontSize: 14,
    fontWeight: 'bold',
  },
  disabledBtn: {
    backgroundColor: '#ccc',
  },
  disabledBtnText: {
    color: '#666',
  },
});

export default AuditionCart;
