import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, TextInput } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Checkbox } from 'react-native-paper';
import FastImage from '@d11/react-native-fast-image';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { Images } from '../../../src/constants/assetsImports';

const categories = {
  1: [
    {
      id: '1-1',
      name: 'Cameras',
      description: 'Glamorous, high-stakes gambling environments.',
      subCategories: ['Digital Cameras', 'Film Cameras'],
    },
    {
      id: '1-2',
      name: 'Camera Lenses',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Prime Lenses',
        'Zoom Lenses',
        'Anamorphic Lenses',
        'Telephoto Lenses',
        'Wide-angle Lenses',
        'Macro Lenses',
      ],
    },
  ],
  2: [
    {
      id: '2-1',
      name: 'Key Lights',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Tungsten Lights', 'LED Lights', 'HMI Lights'],
    },
    {
      id: '2-2',
      name: 'Fill Lights',
      description: 'Glamorous, high-stakes gambling environments.',
      subCategories: ['Softboxes', 'Umbrellas', 'Reflectors'],
    },
    {
      id: '2-3',
      name: 'Back Lights',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Practical Lights', 'Rim Lights'],
    },
    {
      id: '2-4',
      name: 'Light Modifiers',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Gels', 'Reflectors', 'Scrims', 'Barn doors'],
    },
    {
      id: '2-5',
      name: 'Light Modifiers',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Gels', 'Reflectors', 'Scrims', 'Barn doors'],
    },
  ],
  3: [
    {
      id: '3-1',
      name: 'Microphones',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Shotgun', 'Condenser', 'Dynamic mics.'],
    },
    {
      id: '3-2',
      name: 'Boom Poles & Windshields',
      description: 'Glamorous, high-stakes gambling environments.',
      subCategories: ['Equipment for capturing clean dialogue'],
    },
    {
      id: '3-3',
      name: 'Field Recorders',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [' Zoom H5', 'Rim Lights', 'Tascam'],
    },
    {
      id: '3-4',
      name: 'Mixing Consoles',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Used for live sound mixing and recording'],
    },
    {
      id: '3-5',
      name: 'Wireless Audio Systems',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['For capturing audio remotely'],
    },
  ],
  4: [
    {
      id: '4-1',
      name: 'C-Stands & Light Stands',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Used for supporting lights and accessories.'],
    },
    {
      id: '4-2',
      name: 'Clamps & Mounts',
      description: 'Glamorous, high-stakes gambling environments',
      subCategories: ['For rigging cameras and lights to various surfaces.'],
    },
    {
      id: '4-3',
      name: 'Flags & Scrims',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Used to control and shape lighting'],
    },
    {
      id: '4-4',
      name: 'Dollies & Track Systems',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['For smooth camera movement'],
    },
    {
      id: '4-5',
      name: 'Gimbals & Stabilizers',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Handheld stabilizers like DJI Ronin and Steadicam'],
    },
  ],
  5: [
    {
      id: '5-1',
      name: 'Production Tents & Canopies',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Shelter for outdoor film crews'],
    },
    {
      id: '5-2',
      name: 'Directors Chairs & Monitor Stands',
      description: 'Glamorous, high-stakes gambling environments.',
      subCategories: ['Used on set for viewing live feeds'],
    },
    {
      id: '5-3',
      name: 'Power & Batteries',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['V-mount batteries,', 'Portable generators'],
    },
    {
      id: '5-4',
      name: 'On-Set Storage & Transport',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Cases', 'carts for equipment'],
    },
  ],
  6: [
    {
      id: '6-1',
      name: 'Tripods & Fluid Heads',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Smooth shots ', 'Steady shots '],
    },
    {
      id: '6-2',
      name: 'Sliders & Motion Control',
      description: 'Glamorous, high-stakes gambling environments.',
      subCategories: ['For controlled tracking shots.'],
    },
    {
      id: '6-3',
      name: 'Jibs & Cranes',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Extended arm rigs for dynamic angles'],
    },
    {
      id: '6-4',
      name: 'Car Mounts & Rigging Kits',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['To mount cameras on vehicles.'],
    },
  ],
  7: [
    {
      id: '7-1',
      name: 'Workstations & Laptops',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['High-performance computers for video editing'],
    },
    {
      id: '7-2',
      name: 'Editing Software',
      description: 'Glamorous, high-stakes gambling environments.',
      subCategories: ['Adobe Premiere Pro', 'DaVinci Resolve', 'Final Cut Pro'],
    },
    {
      id: '7-3',
      name: 'Color Grading Monitors',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Calibrated screens for professional color correction'],
    },
    {
      id: '7-4',
      name: 'Storage Solutions',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['SSDs', 'RAID storage', 'NAS systems'],
    },
  ],
  8: [
    {
      id: '8-1',
      name: 'Professional Drone',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['DJI Inspire', 'Phantom', 'FPV drones'],
    },
    {
      id: '8-2',
      name: 'Drone Camera Gimbals',
      description: 'Glamorous, high-stakes gambling environments.',
      subCategories: ['Stabilization systems for smooth shots'],
    },
    {
      id: '8-3',
      name: 'Accessories',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Extra batteries', 'Propellers', 'ND filters'],
    },
  ],
  9: [
    {
      id: '9-1',
      name: 'Special Effects Equipment',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Smoke & Fog Machines',
        'Pyrotechnic Equipment',
        'Green Screens & Virtual Sets',
        'Motion Capture Suits',
      ],
    },
  ],
  10: [
    {
      id: '10-1',
      name: 'On-Set Communication & Monitoring ',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Walkie-Talkies & Headsets',
        'Video Transmitters & Receivers',
        'Directors Monitors',
      ],
    },
  ],
  11: [
    {
      id: '11-1',
      name: 'Props & Costumes',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Theatrical items used in film scenes'],
    },
    {
      id: '11-2',
      name: 'Set Construction Tools',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Carpentry', 'Paint', 'Scenic materials'],
    },
    {
      id: '11-3',
      name: 'Production Paperwork & Slates',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Clapperboards', 'Script printing materials'],
    },
  ],
  12: [
    {
      id: '12-1',
      name: 'Tents & Shelters',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['On-location coverage for actors and crew'],
    },
    {
      id: '12-2',
      name: 'Portable Power & Generators',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Power solutions for outdoor sets'],
    },
    {
      id: '12-3',
      name: 'Set Dressing & Furniture',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Items used to decorate film sets.'],
    },
  ],
  13: [
    {
      id: '13-1',
      name: 'LED Volumes & Walls',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Large LED screens for real-time virtual backgrounds'],
    },
    {
      id: '13-2',
      name: 'Virtual Cameras & Tracking Systems',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['For motion tracking'],
    },
    {
      id: '13-3',
      name: 'Game Engine Software',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Unreal Engine', 'Unity', 'Virtual production tools'],
    },
  ],
  14: [
    {
      id: '14-1',
      name: 'Professional Makeup Kit ',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Foundation & Concealers',
        'Powders & Setting Sprays',
        'Blush, Highlighters & Bronzers',
        'Lipsticks & Lip Glosses',
        'Eyeshadows & Liners',
        'Brow Products',
        'Makeup Remover & Cleansing Wipes',
      ],
    },
    {
      id: '14-2',
      name: 'Makeup Brushes & Tools',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Foundation Brushes & Sponges',
        'Powder & Blush Brushes',
        'Eyeliner & Brow Brushes',
        'Lip Brushes',
        'Disposable Applicators',
      ],
    },
    {
      id: '14-3',
      name: 'Airbrush Makeup System',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Airbrush Machine & Compressor',
        'Airbrush Foundations',
        'Airbrush Cleaning Kit',
      ],
    },
    {
      id: '14-4',
      name: 'Special Effects (SFX) Makeup Kit',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Prosthetic Adhesives & Removers',
        'Liquid Latex & Silicone',
        'Gelatin & Wax',
        'Fake Blood & Bruising Wheels',
        'Bald Caps & Face Prosthetics',
        'Alcohol-Activated Paints',
      ],
    },
    {
      id: '14-5',
      name: 'Hair Styling Tools & Products',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Professional Hair Dryers & Curling Irons',
        'Flat Irons & Wands',
        'Hair Sprays & Mousses',
        'Hair Extensions & Wigs',
        'Bobby Pins & Hair Clips',
        'Wig Caps & Adhesives',
      ],
    },
    {
      id: '14-6',
      name: 'Skincare & Prep Products',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Moisturizers & Primers',
        'SPF & Anti-Shine Products',
        'Hydrating Mists & Serums',
        'Face Masks & Eye Patches',
      ],
    },
    {
      id: '14-7',
      name: 'Hygiene & Sanitation Supplies',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Brush Cleaners & Sanitizers',
        'SPF & Anti-Shine ProductsDisposable Face Masks & Gloves',
        'Alcohol Wipes & Hand Sanitizers',
        'Towel & Makeup Capes',
      ],
    },
    {
      id: '14-8',
      name: 'On-Set Touch-Up Kit',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Blotting Papers & Oil Control Powders',
        'Lipstick & Liner Touch-ups',
        'Setting Spray',
        'Small Brushes & Sponges',
      ],
    },
    {
      id: '14-9',
      name: 'Makeup Station & Storage',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: ['Portable Makeup Chair', 'Lighted Makeup Mirror', 'Makeup Case or Trolley'],
    },
    {
      id: '14-10',
      name: 'Makeup Station & Storage',
      description: 'Luxury living spaces for high-end drama or thrillers.',
      subCategories: [
        'Greasepaints & Cake Makeup',
        'Beard & Mustache Kits',
        'Aging & Wrinkle Stencils',
        'Tattoo Cover Products',
      ],
    },
  ],
};

const MarketPlaceSubCategory = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { id, value } = route.params;
  const selectedCategory = categories[id] || [];
  const [expandedItem, setExpandedItem] = useState(null);
  const [selectedSubCategories, setSelectedSubCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);

  const toggleCategorySelection = categoryId => {
    setSelectedCategories(prevSelected =>
      prevSelected.includes(categoryId)
        ? prevSelected.filter(item => item !== categoryId)
        : [...prevSelected, categoryId],
    );
  };
  const toggleSubCategories = itemId => {
    console.log('expanded item id', itemId, expandedItem);
    setExpandedItem(expandedItem === itemId ? null : itemId);
  };

  const toggleSelection = sub => {
    setSelectedSubCategories(prevSelected =>
      prevSelected.includes(sub)
        ? prevSelected.filter(item => item !== sub)
        : [...prevSelected, sub],
    );
  };
  const filteredCategories = selectedCategory.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text
        style={{
          fontSize: 20,
          fontWeight: 'bold',
          marginBottom: 10,
          color: 'gray',
        }}
      >
        {value}
      </Text>
      <View style={styles.inputField}>
        <TextInput
          placeholder="Search items..."
          value={searchTerm}
          onChangeText={setSearchTerm}
          style={styles.input}
        />
        <Icon name="search" size={20} color="gray" style={styles.searchIcon} />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {filteredCategories.map(item => (
          <View key={item.id}>
            <TouchableOpacity
              onPress={() => toggleSubCategories(item.id)}
              style={{
                // padding: 15,
                marginVertical: 5,

                borderRadius: 10,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 12,
                  backgroundColor: '#fff',
                }}
              >
                <FastImage source={Images.CasinoFloors} style={styles.icon} />
                <View style={styles.textContainer}>
                  <Text style={styles.title}>{item.name}</Text>
                  <Text style={styles.description}>{item.description}</Text>
                </View>
                <Checkbox
                  status={selectedCategories.includes(item.id) ? 'checked' : 'unchecked'}
                  onPress={() => toggleCategorySelection(item.id)}
                  color="#00A2E8"
                />
              </View>
            </TouchableOpacity>
            {expandedItem === item.id && (
              <View
                style={{
                  paddingLeft: 20,
                  marginTop: 5,
                  flexDirection: 'row',
                  width: responsiveWidth(90),
                  flexWrap: 'wrap',
                }}
              >
                {item.subCategories.map((sub, index) => (
                  <TouchableOpacity
                    key={index}
                    style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 2 }}
                    onPress={() => toggleSelection(sub)}
                  >
                    <Checkbox
                      status={selectedSubCategories.includes(sub) ? 'checked' : 'unchecked'}
                      color="#007bff"
                    />
                    <Text style={{ fontSize: 14, color: 'black' }}>{sub}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Next Button */}
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('NextScreen', { selectedCategories, selectedSubCategories })
        }
        style={[
          styles.continueButton,
          {
            backgroundColor:
              selectedCategories.length > 0 || selectedSubCategories.length > 0
                ? '#00A2E8'
                : '#cccccc',
          },
        ]}
        disabled={selectedCategories.length === 0 && selectedSubCategories.length === 0}
      >
        <Text style={styles.continueText}>Next</Text>
      </TouchableOpacity>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'gray',
  },
  subHeader: {
    fontSize: 15,
    marginBottom: 10,
    color: 'gray',
  },
  inputField: {
    backgroundColor: 'lightgray',
    borderRadius: 10,
    paddingRight: 15,
    paddingLeft: responsiveHeight(1),
    width: responsiveWidth(90),
    marginBottom: 10,
  },
  input: {
    height: responsiveHeight(5.4),
    fontSize: responsiveFontSize(2),
    color: 'black',
    textAlign: 'left',
  },
  serviceContainer: {
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    elevation: 2,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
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
    fontWeight: 'bold',
    color: '#000',
  },
  description: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  searchIcon: {
    height: 22,
    width: 22,
    position: 'absolute',
    right: 15,
    top: 13,
  },
  subOptionsContainer: {
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginTop: 5,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
  },
  continueText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  continueButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 5,
    alignItems: 'center',
  },
});
export default MarketPlaceSubCategory;
