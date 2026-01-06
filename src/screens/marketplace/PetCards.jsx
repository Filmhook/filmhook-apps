import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const originalPetData = [
  {
    id: '1',
    name: 'Ruger',
    type: 'Cattle dog',
    price: 100,
    distance: '6km',
    image: 'https://www.wondercide.com/cdn/shop/articles/Upside_down_gray_cat.png?v=1685551065',
  },
  {
    id: '2',
    name: 'Tiger',
    type: 'Beagle',
    price: 500,
    distance: '2km',
    image:
      'https://english.cdn.zeenews.com/sites/default/files/2024/10/17/1549102-untitled-design-2024-10-17t102417.281.jpg',
  },
  {
    id: '3',
    name: 'Fluffy',
    type: 'Husky',
    price: 120,
    distance: '1.5km',
    image:
      'https://preview.redd.it/7pigipv8bn171.jpg?width=640&crop=smart&auto=webp&s=310dfeea3ba7a4d351057fc30d1f030d41053820',
  },
  {
    id: '4',
    name: 'Wolf',
    type: 'timber',
    price: 320,
    distance: '0.5km',
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVdDFubH89v2RDOj-EWStfdQvkl-aj7YeIPvZAtrRpJfHjiwrdkve5eioddkp5lpebJow&usqp=CAU',
  },
  {
    id: '5',
    name: 'dog',
    type: 'Hound',
    price: 160,
    distance: '1.0km',
    image:
      'https://www.moretonbay.qld.gov.au/files/content/public/v/3/news/media/council-crackdown-on-dangerous-dogs/dog.jpg?dimension=pageimage&w=480',
  },
  {
    id: '6',
    name: 'Hippo',
    type: 'pygmy',
    price: 320,
    distance: '4.5km',
    image: 'https://www.kruger-2-kalahari.com/images/Hippo-pilans.jpg',
  },
  {
    id: '7',
    name: 'Monkey',
    type: 'Western Gorilla',
    price: 220,
    distance: '2.5km',
    image:
      'https://static.vecteezy.com/system/resources/thumbnails/033/654/292/small/celebes-crested-macaque-with-open-mouth-close-up-on-the-green-natural-background-generative-ai-free-photo.jpg',
  },
];

const PetCard = ({ item }) => {
  const [isFav, setIsFav] = useState(false);

  return (
    <View style={styles.card}>
      <LinearGradient colors={['#e0f7fa', '#ffffff']} style={styles.imageContainer}>
        <Image source={{ uri: item.image }} style={styles.image} />
        <TouchableOpacity style={styles.heart} onPress={() => setIsFav(!isFav)}>
          <MaterialDesignIcons name={isFav ? 'heart' : 'heart-outline'} size={20} color={isFav ? 'red' : '#555'} />
        </TouchableOpacity>
      </LinearGradient>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.type}>{item.type}</Text>
      <View style={styles.footerRow}>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
        <Text style={styles.distance}>📍 {item.distance}</Text>
      </View>
    </View>
  );
};

const PetCards = () => {
  const [searchText, setSearchText] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [data, setData] = useState(originalPetData);

  const filteredData = [...data]
    .filter(
      pet =>
        pet.name.toLowerCase().includes(searchText.toLowerCase()) ||
        pet.type.toLowerCase().includes(searchText.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'type') return a.type.localeCompare(b.type);
      return 0;
    });

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>🐶Shooting Pets and Animals </Text>
      <Text></Text>

      <TextInput
        placeholder="Search by name or type"
        style={styles.searchInput}
        value={searchText}
        onChangeText={setSearchText}
      />

      {/* <View style={styles.sortButtons}>
        <TouchableOpacity onPress={() => setSortBy('name')} style={styles.sortButton}>
          <Text style={styles.sortText}>N</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setSortBy('price')} style={styles.sortButton}>
          <Text style={styles.sortText}>Price</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setSortBy('type')} style={styles.sortButton}>
          <Text style={styles.sortText}>Type</Text>
        </TouchableOpacity>
      </View> */}

      <FlatList
        data={filteredData}
        numColumns={2}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <PetCard item={item} />}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f2f4f7',
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#333',
  },
  searchInput: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
    textAlign: 'center',
    fontSize: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sortButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sortButton: {
    backgroundColor: '#ffffff',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    elevation: 2,
  },
  sortText: {
    color: '#333',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    width: CARD_WIDTH,
    borderRadius: 20,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  imageContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 8,
    backgroundColor: '#EEF1F6',
  },
  image: {
    width: '100%',
    height: 130,
    resizeMode: 'cover',
  },
  heart: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 4,
    elevation: 3,
  },
  name: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#222',
  },
  type: {
    fontSize: 13,
    color: '#555',
    marginTop: 2,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    alignItems: 'center',
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  distance: {
    fontSize: 12,
    color: '#888',
  },
});

export default PetCards;
