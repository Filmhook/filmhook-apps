// ShootingLocationPage.js
import FastImage from "@d11/react-native-fast-image";
import MasonryList from "@react-native-seoul/masonry-list";
import Feather from "@react-native-vector-icons/feather";
import Ionicons from "@react-native-vector-icons/ionicons";
import MaterialIcons from "@react-native-vector-icons/material-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  Easing,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { Calendar } from 'react-native-calendars';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Text, TextInput, TouchableOpacity, View } from "../../../components/themed";
import { Images } from "../../../constants/assetsImports";
import { shootingLocationServices } from "../../../hooks/services";
import { ThemeContext } from "../../../theme/ThemeProvider";
import { getUserId } from "../../../utils/utils";
import styles from "./ShootingLocationPageStyls";

const PriceRow = ({ label, hrs, discount, price, isLast }) => {
  const theme = useContext(ThemeContext);
  if (!price || Number(price.replace?.(/[^\d]/g, "")) === 0) {
    return null;
  }

  return (
    <View
      style={[
        styles.priceRow,
        { backgroundColor: theme.backgroundColorSecondary },
        isLast && styles.priceRowLast,
      ]}
    >
      <Text style={styles.priceLabel}>{label}</Text>
      <Text style={styles.priceHrs}>{hrs}</Text>
      <View style={styles.discountChip}>
        <Text style={styles.discountText}>{discount ?? "-"}</Text>
      </View>
      <Text style={styles.priceValue}>{price}</Text>
    </View>
  );
};

const EmptyState = () => (
  <View style={styles.emptyWrapper}>
    <Ionicons name="home-outline" size={48} color="#ccc" />
    <Text style={styles.emptyTitle}>No property post found</Text>
    <Text style={styles.emptySub}>
      Try selecting a different industry or check back later
    </Text>
  </View>
);

const LocationCard = React.memo(({ item, onToggleFav, likingId, industryId }) => {
  const theme = useContext(ThemeContext);
  const navigation = useNavigation();
  const [imgError, setImgError] = useState(false);

  const fallback = Images.BasementsAttics;

  const imageUrl =
    typeof item?.image === "string" && item.image.trim() !== ""
      ? item.image
      : null;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.backgroundColorSecondary }]}
      onPress={() =>
        navigation.navigate("ShootingLocationDetail", {
          property: item.__raw,
        })
      }
      activeOpacity={0.8}
    >
      <View style={[styles.imageWrapper, { backgroundColor: theme.backgroundColorSecondary }]}>
        <FastImage
          source={
            !imgError && imageUrl
              ? { uri: imageUrl }
              : fallback
          }
          style={styles.cardImage}
          onError={() => setImgError(true)}
        />
        <View style={styles.leftBadge}>
          <Text style={styles.badgeText}>{item.averageRating}⭐</Text>
        </View>
        <TouchableOpacity
          disabled={likingId === item.id}
          style={[styles.favBtn, likingId === item.id && styles.favBtn2]}
          onPress={() => onToggleFav(item.id)}
        >
          {likingId === item.id ? (
            <ActivityIndicator size="small" color="#ff2d55" />
          ) : (
            <Ionicons
              name={item.fav ? "heart" : "heart-outline"}
              size={16}
              color="#ff2d55"
            />
          )}
        </TouchableOpacity>
      </View>

      <View style={[styles.cardBody, { backgroundColor: theme.backgroundColorSecondary }]}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.cardSubTitle}>{item.location}</Text>
        <View style={styles.locationDivider} />

        {item.entire && (
          <>
            <Text style={styles.sectionTitle}>Entire Property</Text>

            {item.entire.day && (
              <PriceRow
                label="Day Shoot"
                hrs="12hrs"
                discount={item.entire.day.discount}
                price={item.entire.day.price}
              />
            )}

            {item.entire.night && (
              <PriceRow
                label="Night Shoot"
                hrs="12hrs"
                discount={item.entire.night.discount}
                price={item.entire.night.price}
              />
            )}

            {item.entire.full && (
              <PriceRow
                label="Full Day"
                hrs="24hrs"
                discount={item.entire.full.discount}
                price={item.entire.full.price}
                isLast={!item.single}
              />
            )}
          </>
        )}

        {item.entire && item.single && (
          <View style={styles.sectionDivider} />
        )}

        {item.single && (
          <>
            <Text style={styles.sectionTitle}>Single Property</Text>

            {item.single.day && (
              <PriceRow
                label="Day Shoot"
                hrs="12hrs"
                discount={item.single.day.discount}
                price={item.single.day.price}
              />
            )}

            {item.single.night && (
              <PriceRow
                label="Night Shoot"
                hrs="12hrs"
                discount={item.single.night.discount}
                price={item.single.night.price}
              />
            )}

            {item.single.full && (
              <PriceRow
                label="Full Day"
                hrs="24hrs"
                discount={item.single.full.discount}
                price={item.single.full.price}
                isLast
              />
            )}
          </>
        )}
      </View>
    </TouchableOpacity>
  );
});

const FilterOption = ({ label, active, onPress }) => (
  <TouchableOpacity
    style={[styles.optionBtn, active && styles.optionActive]}
    onPress={onPress}
  >
    <Text style={[styles.optionText, active && styles.optionTextActive]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const mapApiPropertyToCard = (property) => {
  const pricing = property.subcategorySelectionDTO || {};

  return {
    id: property.id,
    __raw: property,
    name:
      property.propertyName ||
      property.category?.name ||
      "Outdoor Shooting Location",
    location: property.location,
    rating: property.adminRating?.toFixed(1) || "0.0",
    averageRating: Number(property.averageRating ?? 0).toFixed(1),
    fav: property.likedByUser,
    image: property.imageUrls?.[0]?.filePath || "",
    industryName: property.industryName,
    locationType:
      property.type?.name?.toLowerCase().includes("outdoor")
        ? "OUTDOOR"
        : "INDOOR",
    entire: pricing.entireProperty
      ? {
        day: {
          discount: `${pricing.entirePropertyDayDiscountPercent || 0}%`,
          price: `₹ ${pricing.entireDayPropertyPrice || 0}`,
        },
        night: {
          discount: `${pricing.entirePropertyNightDiscountPercent || 0}%`,
          price: `₹ ${pricing.entireNightPropertyPrice || 0}`,
        },
        full: {
          discount: `${pricing.entirePropertyFullDayDiscountPercent || 0}%`,
          price: `₹ ${pricing.entireFullDayPropertyPrice || 0}`,
        },
      }
      : null,

    single: pricing.singleProperty
      ? {
        day: {
          discount: `${pricing.singlePropertyDayDiscountPercent || 0}%`,
          price: `₹ ${pricing.singleDayPropertyPrice || 0}`,
        },
        night: {
          discount: `${pricing.singlePropertyNightDiscountPercent || 0}%`,
          price: `₹ ${pricing.singleNightPropertyPrice || 0}`,
        },
        full: {
          discount: `${pricing.singlePropertyFullDayDiscountPercent || 0}%`,
          price: `₹ ${pricing.singleFullDayPropertyPrice || 0}`,
        },
      }
      : null,
  };
};

const ShootingLocation = ({ route }) => {
  const theme = useContext(ThemeContext);
  const [query, setQuery] = useState("");
  const colorAnimation = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const { selectedIndIds, fromPropertyDetails } = route.params || {};
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [markedDates, setMarkedDates] = useState({});
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [locationTypeFilter, setLocationTypeFilter] = useState(null);
  const [selectedDates, setSelectedDates] = useState('Select dates');
  const [likingId, setLikingId] = useState(null);

  const [filters, setFilters] = useState({
    sortBy: null,
    propertyType: null,
    priceType: null,
    order: null,
  });

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {

        if (fromPropertyDetails) {
          navigation.reset({
            index: 0,
            routes: [{ name: "CountryPage" }],
          });
        } else {
          navigation.goBack();
        }

        return true;
      };

      const sub = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => sub.remove();
    }, [fromPropertyDetails])
  );

  const selectSortBy = useCallback((value) => {
    if (value === "rating") {
      setFilters({
        sortBy: "rating",
        order: "desc",
        propertyType: null,
        priceType: null,
      });
    } else {
      setFilters({
        sortBy: "price",
        propertyType: null,
        priceType: null,
        order: null,
      });
    }
  }, []);

  const selectPropertyType = useCallback((value) => {
    setFilters(p => ({
      ...p,
      propertyType: value,
      priceType: null,
      order: null,
    }));
  }, []);

  const selectPriceType = useCallback((value) => {
    setFilters(p => ({
      ...p,
      priceType: value,
      order: p.order ?? "asc",
    }));
  }, []);

  const isApplyDisabled = useMemo(() => {
    return filters.sortBy === "rating"
      ? !filters.order
      : !filters.sortBy ||
      !filters.propertyType ||
      !filters.priceType ||
      !filters.order;
  }, [filters]);

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      const userId = await getUserId();

      const data = await shootingLocationServices.getPropertiesByIndustry({
        industryId: Array.isArray(selectedIndIds)
          ? selectedIndIds[0]
          : selectedIndIds,
        userId,
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      });
      setProperties(data);
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  }, [selectedIndIds, startDate, endDate]);

  const applyFilters = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        sortBy: filters.sortBy,
        order: filters.order,
        propertyType: filters.propertyType,
        priceType: filters.priceType,
        industryId: selectedIndIds,
      };

      const data = await shootingLocationServices.getSortedProperties(params);
      setProperties(data);
    } catch (error) {
      console.log("Filter error:", error);
    } finally {
      setLoading(false);
    }
  }, [filters, selectedIndIds]);

  useEffect(() => {
    if (!selectedIndIds) return;
    fetchProperties();
  }, [selectedIndIds, fetchProperties]);

  useFocusEffect(
    useCallback(() => {
      if (!selectedIndIds) return;
      fetchProperties();
    }, [selectedIndIds, fetchProperties])
  );

  useEffect(() => {
    const startAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(colorAnimation, {
            toValue: 1,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
          Animated.timing(colorAnimation, {
            toValue: 0,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
        ])
      ).start();
    };

    startAnimation();
  }, [colorAnimation]);

  const color = colorAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FF0000', '#07a4f5'],
  });

  const handleToggleFav = useCallback(async (propertyId) => {
    if (likingId === propertyId) return;

    try {
      setLikingId(propertyId);
      const userId = await getUserId();

      await shootingLocationServices.togglePropertyLike({
        propertyId,
        userId,
      });

      await fetchProperties();
    } finally {
      setLikingId(null);
    }
  }, [likingId, fetchProperties]);

  const handleSearch = useCallback(() => {
    fetchProperties();
  }, [fetchProperties]);

  const onDayPress = useCallback((day) => {
    const dateString = day.dateString;

    setStartDate(prevStart => {
      setEndDate(prevEnd => {
        // First date selection
        if (!prevStart || (prevStart && prevEnd)) {
          setMarkedDates({
            [dateString]: { selected: true, marked: true }
          });
          return null;
        }

        // If second date is before first
        if (dateString < prevStart) {
          setMarkedDates({
            [dateString]: { selected: true, marked: true }
          });
          return null;
        }

        // Create range
        const range = {};
        let d = new Date(prevStart);
        const end = new Date(dateString);

        while (d <= end) {
          const ds = d.toISOString().split('T')[0];
          range[ds] = { selected: true, marked: true };
          d.setDate(d.getDate() + 1);
        }

        setMarkedDates(range);
        return dateString;
      });

      // Return new start date
      if (!prevStart || (prevStart && endDate)) {
        return dateString;
      }
      if (dateString < prevStart) {
        return dateString;
      }
      return prevStart;
    });
  }, [endDate]);

  const formatDate = useCallback((date) => {
    const d = new Date(date);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1)
      .toString()
      .padStart(2, '0')}/${d.getFullYear()}`;
  }, []);



  const headerComponent = useMemo(
    () => (
      <View style={styles.headerRow}>
        <View style={styles.leftColumn}>
          <Text style={styles.headerTitle}>Shooting Locations</Text>
          <TouchableOpacity style={styles.allSearchWrap}>
            <Text style={styles.allSearch}>All Search</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => navigation.navigate('AgreeToListLocation')}
            style={styles.floatingButton}
          >
            <Animated.Text style={[styles.listPropertyText, { color }]}>
              List New Property here!
            </Animated.Text>
            <View style={styles.writeIconWrapper}>
              <Feather name="edit" size={20} color="#07a4f5" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconHeart}
            onPress={() => navigation.navigate("FavoriteDetails")}
          >
            <Ionicons name="heart" size={20} color="#ff2d55" />
            <Text style={styles.Favorite}>Favorite</Text>
          </TouchableOpacity>
        </View>
      </View>
    ),
    [color, navigation]
  );

  const mappedProperties = useMemo(
    () => properties.map(mapApiPropertyToCard),
    [properties]
  );

  const industryName = mappedProperties?.[0]?.industryName ?? "";
  useEffect(() => {
    if (!mappedProperties || mappedProperties.length === 0) return;

    // If already selected, don't override user selection
    if (locationTypeFilter) return;

    const hasIndoor = mappedProperties.some(
      item => item.locationType === 'INDOOR'
    );

    const hasOutdoor = mappedProperties.some(
      item => item.locationType === 'OUTDOOR'
    );

    if (hasIndoor) {
      setLocationTypeFilter('INDOOR');
    } else if (hasOutdoor) {
      setLocationTypeFilter('OUTDOOR');
    }
  }, [mappedProperties, locationTypeFilter]);



  const filteredProperties = useMemo(() => {
    return mappedProperties.filter(item => {
      const matchesSearch =
        !query ||
        item.name?.toLowerCase().includes(query.trim().toLowerCase());

      const matchesLocationType =
        !locationTypeFilter || item.locationType === locationTypeFilter;

      return matchesSearch && matchesLocationType;
    });
  }, [mappedProperties, query, locationTypeFilter]);

  const searchSection = useMemo(
    () => (
      <>
        <View style={[styles.searchBox, { backgroundColor: theme.backgroundColorSecondary }]}>
          <MaterialIcons name="search" size={20} color="#0077c8" />
          <TextInput
            placeholder="Search by Property Name"
            placeholderTextColor="#9b9b9b"
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
          />
          <TouchableOpacity onPress={() => setShowFilterModal(true)}>
            <Ionicons name="funnel-outline" size={20} color="#00a2e8" />
          </TouchableOpacity>
        </View>

        <View style={[styles.dateRow, { backgroundColor: theme.backgroundColorSecondary }]}>
          <TouchableOpacity
            style={styles.dateLeft}
            onPress={() => {
              console.log('📅 Date pressed');
              setShowCalendar(true);
            }}
            activeOpacity={0.7}
          >
            <View pointerEvents="none">
              <FastImage
                source={Images.calander_new}
                style={styles.icon}
              />
            </View>
            <Text style={styles.dateText}>{selectedDates}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Text style={styles.searchBtnText}>Search</Text>
          </TouchableOpacity>
        </View>

        <Modal
          visible={showCalendar}
          transparent
          animationType="slide"
          onRequestClose={() => setShowCalendar(false)}
        >
          <TouchableWithoutFeedback onPress={() => setShowCalendar(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={[styles.calendarContainer, { backgroundColor: theme.backgroundColor }]}>
                  <Calendar
                    markedDates={markedDates}
                    onDayPress={onDayPress}
                    markingType="simple"
                    minDate={new Date().toISOString().split('T')[0]}
                    key={theme.backgroundColor}
                    theme={{
                      backgroundColor: { backgroundColor: theme.backgroundColor },
                      calendarBackground: { backgroundColor: theme.backgroundColor },
                      textSectionTitleColor: theme.placeholderColor,
                      selectedDayBackgroundColor: '#00adf5',
                      selectedDayTextColor: '#ffffff',
                      todayTextColor: '#00adf5',
                      dayTextColor: theme.color,
                      textDisabledColor: '#dd99ee',
                      monthTextColor: theme.color,
                      arrowColor: theme.color,
                    }}
                  />
                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={() => {
                      if (startDate && endDate) {
                        setSelectedDates(
                          `${formatDate(startDate)} - ${formatDate(endDate)}`
                        );
                      } else if (startDate) {
                        setSelectedDates(formatDate(startDate));
                      }
                      setShowCalendar(false);
                    }}
                  >
                    <Text style={styles.closeBtnText}>Done</Text>
                  </TouchableOpacity>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        <View style={styles.tabsRow}>
          <View style={styles.textbollywood}>
            <Text style={styles.tabTextbolly}>
              {industryName}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.tabBtnOutline, { backgroundColor: theme.backgroundColorSecondary },
              locationTypeFilter === 'INDOOR' && styles.tabActive,
            ]}
            onPress={() => setLocationTypeFilter('INDOOR')}
          >
            <Text
              style={[
                styles.tabText,
                locationTypeFilter === 'INDOOR' && styles.tabTextActive,
              ]}
            >
              INDOOR
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabBtnOutline,
              { backgroundColor: theme.backgroundColorSecondary },
              locationTypeFilter === 'OUTDOOR' && styles.tabActive,
            ]}
            onPress={() => setLocationTypeFilter('OUTDOOR')}
          >
            <Text
              style={[
                styles.tabText,
                locationTypeFilter === 'OUTDOOR' && styles.tabTextActive,
              ]}
            >
              OUTDOOR
            </Text>
          </TouchableOpacity>
        </View>
      </>
    ),
    [
      query,
      selectedDates,
      industryName,
      showCalendar,
      markedDates,
      onDayPress,
      handleSearch,
      locationTypeFilter,
      startDate,
      endDate,
      formatDate, theme
    ]
  );

  return (
    <SafeAreaProvider style={styles.screen}>
      <View style={styles.container}>
        {headerComponent}
        {searchSection}

        <Modal visible={showFilterModal} onRequestClose={() => setShowFilterModal(false)} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
              <Text style={styles.modalTitle}>Filter & Sort</Text>

              <Text style={styles.sectionLabel}>Sort By</Text>
              <View style={styles.row}>
                <FilterOption
                  label="Price"
                  active={filters.sortBy === "price"}
                  onPress={() => selectSortBy("price")}
                />
                <FilterOption
                  label="Rating"
                  active={filters.sortBy === "rating"}
                  onPress={() => selectSortBy("rating")}
                />
              </View>

              {filters.sortBy === "rating" && (
                <>
                  <Text style={styles.sectionLabel}>Rating Order</Text>
                  <View style={styles.row}>
                    <FilterOption
                      label="Low → High"
                      active={filters.order === "asc"}
                      onPress={() =>
                        setFilters(p => ({ ...p, order: "asc" }))
                      }
                    />
                    <FilterOption
                      label="High → Low"
                      active={filters.order === "desc"}
                      onPress={() =>
                        setFilters(p => ({ ...p, order: "desc" }))
                      }
                    />
                  </View>
                </>
              )}

              {filters.sortBy === "price" && (
                <>
                  <Text style={styles.sectionLabel}>Property Type</Text>
                  <View style={styles.row}>
                    <FilterOption
                      label="Entire Property"
                      active={filters.propertyType === "entire"}
                      onPress={() => selectPropertyType("entire")}
                    />
                    <FilterOption
                      label="Single Property"
                      active={filters.propertyType === "single"}
                      onPress={() => selectPropertyType("single")}
                    />
                  </View>
                </>
              )}

              {filters.sortBy === "price" && filters.propertyType && (
                <>
                  <Text style={styles.sectionLabel}>Price Type</Text>
                  <View style={styles.row}>
                    <FilterOption
                      label="Day"
                      active={filters.priceType === "day"}
                      onPress={() => selectPriceType("day")}
                    />
                    <FilterOption
                      label="Night"
                      active={filters.priceType === "night"}
                      onPress={() => selectPriceType("night")}
                    />
                    <FilterOption
                      label="Full Day"
                      active={filters.priceType === "full"}
                      onPress={() => selectPriceType("full")}
                    />
                  </View>
                </>
              )}

              {filters.sortBy === "price" && filters.priceType && (
                <>
                  <Text style={styles.sectionLabel}>Price Order</Text>
                  <View style={styles.row}>
                    <FilterOption
                      label="Low → High"
                      active={filters.order === "asc"}
                      onPress={() =>
                        setFilters(p => ({ ...p, order: "asc" }))
                      }
                    />
                    <FilterOption
                      label="High → Low"
                      active={filters.order === "desc"}
                      onPress={() =>
                        setFilters(p => ({ ...p, order: "desc" }))
                      }
                    />
                  </View>
                </>
              )}

              <View style={styles.actionRow}>
                <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                  <Text style={styles.cancelBtn}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.applyBtn,
                    isApplyDisabled && styles.favBtn2
                  ]}
                  disabled={isApplyDisabled}
                  onPress={() => {
                    applyFilters();
                    setShowFilterModal(false);
                  }}
                >
                  <Text style={styles.applyText}>Apply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {loading ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size="large" color="#00A2E8" />
            <Text style={{ marginTop: 10 }}>Loading properties...</Text>
          </View>
        ) : filteredProperties.length === 0 ? (
          <EmptyState />
        ) : (
          <MasonryList
            data={filteredProperties}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            renderItem={({ item }) => (
              <LocationCard
                item={item}
                onToggleFav={handleToggleFav}
                likingId={likingId}
                industryId={selectedIndIds}
              />
            )}
          />
        )}
      </View>
    </SafeAreaProvider>
  );
};

export default ShootingLocation;
