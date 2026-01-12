import FastImage from "@d11/react-native-fast-image";
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { responsiveFontSize, responsiveHeight, responsiveWidth } from "react-native-responsive-dimensions";
import { useDispatch, useSelector } from 'react-redux';
import privateAPI from "../../../api/privateAPI";
import { updateStepField } from "../../../state/redux/formSlice";
import { setStep } from "../../../state/redux/stepSlice";
import { ThemeContext } from "../../../theme/ThemeProvider";

const ShootingLocationScreen = () => {
  const [selectedService, setSelectedService] = useState(false);
  const [, setSelectedOptions] = useState({});
  const navigation = useNavigation()
  const { backgroundColor, color } = useContext(ThemeContext)

  const route = useRoute();
  const { selectedId } = route.params;
  console.log("selectedId", selectedId)

  const toggleService = (serviceId) => {
    setSelectedService((prev) => (prev === serviceId ? null : serviceId));
  };

  const toggleSubOption = (serviceId, option) => {
    setSelectedOptions((prev) => {
      const existingOptions = prev[serviceId] || [];
      return {
        ...prev,
        [serviceId]: existingOptions.includes(option)
          ? existingOptions.filter((opt) => opt !== option)
          : [...existingOptions, option],
      };
    });
  };

  const handleAgree = () => {
  if (selectedService) {
    const selectedServiceData = data.find(service => service.id === selectedService);

    dispatch(updateStepField({
      step: 'shootingLocationDetails',
      field: 'subcategoryId',
      value: selectedService,
    }));

    dispatch(nextStep());
    navigation.navigate("ServiceNameScreen", {
      name: selectedServiceData.name,
      image: selectedServiceData.imageUrl,
    });
  } else {
    alert("Please select one option before continuing.");
  }
};



  const dispatch = useDispatch();
  const flatListRef = useRef();
  const currentStep = useSelector((state) => state.step.currentStep);


  useFocusEffect(
    useCallback(() => {
      dispatch(setStep(3));

    }, [dispatch])
  );


  useEffect(() => {
    if (flatListRef.current) {
      flatListRef.current.scrollToIndex({
        index: currentStep,
        animated: true,
        viewPosition: 0.5,
      });
    }
  }, [currentStep]);
  const handleStepPress = (index) => {
    dispatch(setStep(index));
  };

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSubcategories = async () => {
    try {
      const response = await privateAPI.get(
        `api/shooting-location/subcategories/${selectedId}`
      );
      if (response.data.status === 1) {
        setData(response.data.data);
      } else {
        console.error('API returned status 0');
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubcategories();
  }, []);
  const renderServiceItem = ({ item }) => (
    <View style={styles.serviceContainer}>
      <View style={[styles.itemContainer, { backgroundColor }]}>
        <FastImage source={{ uri: item.imageUrl }} style={styles.icon} />
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color }]}>{item.name}</Text>
          <Text style={[styles.description, { color }]}>{item.description}</Text>
        </View>
        <TouchableOpacity onPress={() => toggleService(item.id)} style={{ bottom: responsiveHeight(3) }}>
          <Ionicons
            name={selectedService === item.id ? "checkbox" : "square-outline"}
            size={24}
            color="#00A2E8"
          />
        </TouchableOpacity>
      </View>

    </View>
  );
  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" style={{ flex: 1 }} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor }}>

      <View style={styles.container}>
        <Text style={styles.header}>Indoor Shooting Location</Text>
        <Text style={styles.subHeader}>Select the types of property which you have</Text>

        <FlatList data={data} keyExtractor={(item) => item.id} renderItem={renderServiceItem} />
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedService && { backgroundColor: '#ccc' },
          ]}
          onPress={handleAgree}
          disabled={!selectedService}
        >
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "gray",
  },
  subHeader: {
    fontSize: 15,
    marginBottom: 10,
    color: "gray",
  },
  inputField: {
    backgroundColor: "lightgray",
    borderRadius: 10,
    paddingRight: 15,
    paddingLeft: responsiveHeight(1),
    width: responsiveWidth(90),
    marginBottom: 10,
  },
  input: {
    height: responsiveHeight(5.4),
    fontSize: responsiveFontSize(2),
    color: "black",
    textAlign: "left",
  },
  serviceContainer: {
    marginBottom: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 2,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
  },
  icon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  description: {
    fontSize: 15,
    color: "#666",
    marginTop: 4,
  },
  searchIcon: {
    height: 22,
    width: 22,
    position: "absolute",
    right: 15,
    top: 13,
  },
  subOptionsContainer: {
    padding: 10,
  },
  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#00A2E8",
  },
  continueText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  continueButton: {
    backgroundColor: "#00A2E8",
    paddingVertical: 15,
    borderRadius: 5,
    alignItems: 'center',
  },

});

export default ShootingLocationScreen;