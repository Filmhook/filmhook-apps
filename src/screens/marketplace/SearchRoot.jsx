import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import BuyProducts from './BuyProducts';
import CartRental from './CartRental';
import CheckOutBuy from './CheckOutBuy';
import CountryPage from './CountryPage';
import Timeline from './FilmScreen';
import India from './Industry';
import MarketPlace from './MarketPlace';
import PostProdcuts from './PostProducts';
import RentalProducts from './RentalProducts';

import BlockedProfiles from '../../legacy/Screens/BlockedProfiles';
import BuyRental from '../../legacy/Screens/BuyRental';
import Accessibility from './Accessibility';
import AgreeToListLocation from './AgreeToListLocation';
import AgreeToMarket from './AgreeToMarket';
import BookingScreen from './BookingScreen';
import BookingUI from './BookingUI';
import CartBuy from './cartBuy';
import DescribeServiceScreen from './DescribeServiceScreen';
import FacilitiesScreen from './FacilitiesScreen';
import FilmingRequirementsForm from './FilmingRequirementsForm';
import FilmScreenModeling from './FilmScreenModeling';
import FullviewBuy from './FullviewBuy';
import FullviewRental from './FullviewRental';
import IndustryScreen from './IndustryScreen';
import MarketPlaceCatagory from './MarketPlaceCatagory';
import MarketPlaceSubCategory from './MarketPlaceSubCategory';
import MarketPost from './MarketPost';
import Photo_Video from './Photo_Video';
import Pricing from './Pricing';
import ProjectByuser from './ProjectByUser';
import ServiceNameScreen from './ServiceNameScreen';
import ShootingLocationPage from './ShootingLocation';
import ShootinglocationPost2 from './ShootinglocationPost2';
import ShootingLocationScreen from './ShootingLocationScreen';
import DetailsScreen from './ShootingLocationSub';
import Shootinglocatiopostnew from './Shootinglocatiopostnew';
import SingleSelectList from './SingleSelectList';
import SubProfession from './SubProfession';
import UserData from './UserData';
import UserProfileDetials from './UserProfileDetials';

import Chatbot from './Chatbot';
import PropertyDetails from './PropertyDetails';
import ShootingLocationScreen_outdoor from './ShootingLocationScreen_outdoor';
import SingleSelectList_outdoor from './SingleSelectList_outdoor';

import HotelDetailsScreen from './HotelDetailsScreen';
import MediaUploader from './MediaUploader';
import ShootingLocationCardFullView from './ShootingLocationCardFullView';
import { ShootingLocationList, ShootingLocationsFullView } from './ShootingLocationList';

import AnimalSingleSelectList from './AnimalSingleSelectList';
import BookingUI_outdoor from './BookingUI_outdoor';
import BusinessForm_Sh from './BusinessForm_Sh';
import BusinessFormformarket from './BusinessFormformarket';
import FavoriteDetails from './FavoriteDetails';
import MapIframe from './MapIframe';
import PaymentScreen from './PaymentScreen';
import PetCards from './PetCards';
import SellerForm from './SellerForm';
import LocationInfoForm from './shootinglocationoutdoorpost';
import ShopForm from './ShopForm';
import VerificationForm from './VerificationForm';
import VerifyBankDetailsScreen from './VerifyBankDetailsScreen';
import WelcomeMarket from './WelcomeMarket';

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
      <Stack.Screen name="MarketPlace" component={MarketPlace} />
      <Stack.Screen name="RentalProducts" component={RentalProducts} />
      <Stack.Screen name="BuyProducts" component={BuyProducts} />
      <Stack.Screen name="PostProducts" component={PostProdcuts} />
      <Stack.Screen name="CartRental" component={CartRental} />
      <Stack.Screen name="CheckOutBuy" component={CheckOutBuy} />
      <Stack.Screen name="CartBuy" component={CartBuy} options={{ headerShown: true }} />
      <Stack.Screen name="ShootingLocationPage" component={ShootingLocationPage} />
      <Stack.Screen name="DetailsScreen" component={DetailsScreen} />
      <Stack.Screen name="ShootinglocationPost2" component={ShootinglocationPost2} />
      <Stack.Screen component={UserProfileDetials} name="UserProfileDetials" />
      <Stack.Screen component={BuyRental} name="BuyRental" />
      <Stack.Screen component={ProjectByuser} name="ProjectByuser" />
      <Stack.Screen component={BlockedProfiles} name="BlockedProfiles" />
      <Stack.Screen component={FullviewBuy} name="FullviewBuy" />
      <Stack.Screen component={FullviewRental} name="FullviewRental" />
      <Stack.Screen component={FilmScreenModeling} name="FilmScreenModeling" />
      <Stack.Screen name="Shootinglocatiopostnew" component={Shootinglocatiopostnew} />
      <Stack.Screen name="BookingScreen" component={BookingScreen} />
      <Stack.Screen name="BookingUI" component={BookingUI} />
      <Stack.Screen name="AgreeToListLocation" component={AgreeToListLocation} />
      <Stack.Screen name="ShootingLocationScreen" component={ShootingLocationScreen} />
      <Stack.Screen name="SingleSelectList" component={SingleSelectList} />
      <Stack.Screen name="ServiceNameScreen" component={ServiceNameScreen} />
      <Stack.Screen name="DescribeServiceScreen" component={DescribeServiceScreen} />
      <Stack.Screen name="FacilitiesScreen" component={FacilitiesScreen} />
      <Stack.Screen name="FilmingRequirementsForm" component={FilmingRequirementsForm} />
      <Stack.Screen name="Accessibility" component={Accessibility} />
      <Stack.Screen name="Pricing" component={Pricing} />
      <Stack.Screen name="AgreeToMarket" component={AgreeToMarket} />
      <Stack.Screen name="MarketPlaceCatagory" component={MarketPlaceCatagory} />
      <Stack.Screen name="MarketPlaceSubCategory" component={MarketPlaceSubCategory} />
      <Stack.Screen name="Photo_Video" component={Photo_Video} />
      <Stack.Screen name="VerifyBankDetailsScreen" component={VerifyBankDetailsScreen} />
      <Stack.Screen name="Chatbot" component={Chatbot} />
      <Stack.Screen name="PropertyDetails" component={PropertyDetails} />
      <Stack.Screen name="SingleSelectList_outdoor" component={SingleSelectList_outdoor} />
      <Stack.Screen
        name="ShootingLocationScreen_outdoor"
        component={ShootingLocationScreen_outdoor}
      />
      <Stack.Screen name="ShootingLocationList" component={ShootingLocationList} />
      <Stack.Screen name="ShootingLocationCardFullView" component={ShootingLocationCardFullView} />
      <Stack.Screen name="ShootingLocationsFullView" component={ShootingLocationsFullView} />
      <Stack.Screen name="HotelDetailsScreen" component={HotelDetailsScreen} />
      <Stack.Screen name="MediaUploader" component={MediaUploader} />
      <Stack.Screen name="BusinessForm_Sh" component={BusinessForm_Sh} />
      <Stack.Screen name="PetCards" component={PetCards} />
      <Stack.Screen name="AnimalSingleSelectList" component={AnimalSingleSelectList} />
      <Stack.Screen name="MapIframe" component={MapIframe} />
      <Stack.Screen name="BusinessFormformarket" component={BusinessFormformarket} />
      <Stack.Screen name="SellerForm" component={SellerForm} />
      <Stack.Screen name="ShopForm" component={ShopForm} />
      <Stack.Screen name="VerificationForm" component={VerificationForm} />
      <Stack.Screen name="WelcomeMarket" component={WelcomeMarket} />
      <Stack.Screen name="BookingUI_outdoor" component={BookingUI_outdoor} />
      <Stack.Screen name="LocationInfoForm" component={LocationInfoForm} />
      <Stack.Screen name="FavoriteDetails" component={FavoriteDetails} />
      <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
    </Stack.Navigator>
  );
}
