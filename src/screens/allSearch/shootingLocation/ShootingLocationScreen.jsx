import FastImage from "@d11/react-native-fast-image";
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation, useRoute } from "@react-navigation/native";
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet } from "react-native";
import { responsiveHeight } from "react-native-responsive-dimensions";
import privateAPI from "../../../api/privateAPI";
import { ThemeContext } from "../../../theme/ThemeProvider";
import { Text, TouchableOpacity, View } from "../../../components/themed";

const ShootingLocationScreen = () => {
  const [selectedService, setSelectedService] = useState(false);
  // const [, setSelectedOptions] = useState({});
  const navigation = useNavigation()
  const { backgroundColor, color } = useContext(ThemeContext)

  const route = useRoute();
  const { selectedId } = route.params;

  const toggleService = (serviceId) => {
    setSelectedService((prev) => (prev === serviceId ? null : serviceId));
  };


  const handleAgree = () => {
    if (!selectedService) {
      Alert.alert("Please select one option before continuing.");
      return;
    }

    const selectedServiceData = data.find(
      service => service.id === selectedService
    );

    if (!selectedServiceData) {
      Alert.alert("Something went wrong. Please try again.");
      return;
    }

    navigation.navigate("ServiceNameScreen", {
      subcategoryId: selectedService,
      name: selectedServiceData.name,
      image: selectedServiceData.imageUrl,
    });
  };



  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    if (selectedId) {
      fetchSubcategories();
    }
  }, [selectedId]);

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
    return <ActivityIndicator size="large" color="#0000ff" style={styles.textContainer} />;
  }

  return (
    <View style={[styles.container2, backgroundColor]}>

      <View style={styles.container}>
        <Text style={styles.header}>Indoor Shooting Location</Text>
        <Text style={styles.subHeader}>Select the types of property which you have</Text>

        <FlatList data={data} keyExtractor={(item) => item.id} renderItem={renderServiceItem} />
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedService && styles.continueBtn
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
  container2: {
    flex: 1
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subHeader: {
    fontSize: 15,
    marginBottom: 10,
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
  continueBtn: {
    backgroundColor: '#ccc'
  }

});

export default ShootingLocationScreen;