import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BlockedProfiles from '../../legacy/Screens/BlockedProfiles';
import CountryPage from './CountryPage';
import Timeline from './FilmScreen';
import India from './Industry';
import BuyProducts from './marketplace/BuyProducts';
import CartRental from './marketplace/CartRental';
import CheckOutBuy from './marketplace/CheckOutBuy';

import FilmScreenModeling from './FilmScreenModeling';
import IndustryScreen from './IndustryScreen';
import FullviewBuy from './marketplace/FullviewBuy';
import FullviewRental from './marketplace/FullviewRental';
import MarketPlaceCatagory from './marketplace/MarketPlaceCatagory';
import MarketPlaceSubCategory from './marketplace/MarketPlaceSubCategory';
import MarketPost from './marketplace/MarketPost';
import ProjectByuser from './marketplace/ProjectByUser';
import Pricing from './shootingLocation/Pricing';
import ServiceNameScreen from './shootingLocation/ServiceNameScreen';
// import ShootingLocationPage from './shootingLocation/ShootingLocation';
import ShootingLocationScreen from './shootingLocation/ShootingLocationScreen';
import Shootinglocatiopostnew from './shootingLocation/Shootinglocatiopostnew';
import SingleSelectList from './shootingLocation/SingleSelectList';
import SubProfession from './SubProfession';
import UserData from './UserData';
import UserProfileDetials from './UserProfileDetials';

const Stack = createNativeStackNavigator();
export default function SearchRoot() {
  return (
    <Stack.Navigator initialRouteName="CountryPage" screenOptions={{ headerShown: false }}>
      <Stack.Screen component={CountryPage} name="CountryPage" />
      <Stack.Screen component={India} name="Industry" />
      <Stack.Screen component={SubProfession} name="SubProfession" />
      <Stack.Screen component={IndustryScreen} name="ScreenOne" />
      <Stack.Screen component={Timeline} name="Home" />
      <Stack.Screen component={UserData} name="UserData" />
      <Stack.Screen component={MarketPost} name="MarketPost" />
      <Stack.Screen name="BuyProducts" component={BuyProducts} />
      <Stack.Screen name="CartRental" component={CartRental} />
      <Stack.Screen name="CheckOutBuy" component={CheckOutBuy} />
      {/* <Stack.Screen name="ShootingLocationPage" component={ShootingLocationPage} /> */}
      <Stack.Screen component={UserProfileDetials} name="UserProfileDetials" />
      <Stack.Screen component={ProjectByuser} name="ProjectByuser" />
      <Stack.Screen component={BlockedProfiles} name="BlockedProfiles" />
      <Stack.Screen component={FullviewBuy} name="FullviewBuy" />
      <Stack.Screen component={FullviewRental} name="FullviewRental" />
      <Stack.Screen component={FilmScreenModeling} name="FilmScreenModeling" />
      <Stack.Screen name="Shootinglocatiopostnew" component={Shootinglocatiopostnew} />
      <Stack.Screen name="ShootingLocationScreen" component={ShootingLocationScreen} />
      <Stack.Screen name="SingleSelectList" component={SingleSelectList} />
      <Stack.Screen name="ServiceNameScreen" component={ServiceNameScreen} />
      <Stack.Screen name="Pricing" component={Pricing} />
      <Stack.Screen name="MarketPlaceCatagory" component={MarketPlaceCatagory} />
      <Stack.Screen name="MarketPlaceSubCategory" component={MarketPlaceSubCategory} />
    </Stack.Navigator>
  );
}
