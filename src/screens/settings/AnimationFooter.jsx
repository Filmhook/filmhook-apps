// import React from 'react';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { View, Text, StyleSheet } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import HomeRoot from '.../screens/home/HomeRoot';
// import ChatRoot from '.../screens/chat/ChatRoot/ChatRoot';
// import SearchRoot from '.../screens/marketplace/SearchRoot';

// // Screens
// const HomeScreen = () => (
//   <View style={styles.screen}>
//     <Text style={styles.text}>Home Page</Text>
//   </View>
// );

// const ChatScreen = () => (
//   <View style={styles.screen}>
//     <Text style={styles.text}>Chat Page</Text>
//   </View>
// );

// const AllSearchScreen = () => (
//   <View style={styles.screen}>
//     <Text style={styles.text}>All Search Screen</Text>
//   </View>
// );

// const UserProfileScreen = () => (
//   <View style={styles.screen}>
//     <Text style={styles.text}>User Profile</Text>
//   </View>
// );

// // Bottom Tab Navigator
// const Tab = createBottomTabNavigator();

// const App = () => {
//   return (
//     <NavigationContainer>
//       <Tab.Navigator
//         screenOptions={({ route }) => ({
//           tabBarIcon: ({ color, size }) => {
//             let iconName;

//             if (route.name === 'Home') {
//               iconName = 'home';
//             } else if (route.name === 'Chat') {
//               iconName = 'message-text';
//             } else if (route.name === 'AllSearch') {
//               iconName = 'magnify';
//             } else if (route.name === 'UserProfile') {
//               iconName = 'account-circle';
//             }

//             return <Icon name={iconName} size={size} color={color} />;
//           },
//           tabBarActiveTintColor: '#007bff', // Active tab color
//           tabBarInactiveTintColor: 'gray', // Inactive tab color
//           tabBarStyle: { backgroundColor: '#fff', paddingBottom: 5, height: 60 },
//         })}
//       >
//         {/* <Tab.Screen  name="Home" component={HomeRoot} />
//         <Tab.Screen name="Chat" component={ChatRoot} />
//         <Tab.Screen name="Search" component={SearchRoot} />
//         <Tab.Screen name="User Profile"   component={ProfileRoot} /> */}
//       </Tab.Navigator>
//     </NavigationContainer>
//   );
// };

// export default App;

// const styles = StyleSheet.create({
//   screen: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f8f9fa',
//   },
//   text: {
//     fontSize: 20,
//     fontWeight: 'bold',
//   },
// });
