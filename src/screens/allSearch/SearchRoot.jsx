import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CountryPage from './CountryPage';
import Timeline from './FilmScreen';
import India from './Industry';
import BuyProducts from './marketplace/BuyProducts';
import CartRental from './marketplace/CartRental';
import CheckOutBuy from './marketplace/CheckOutBuy';
import MarketPlace from './marketplace/MarketPlace';
import PostProdcuts from './marketplace/PostProducts';
import RentalProducts from './marketplace/RentalProducts';

import BlockedProfiles from '../../legacy/Screens/BlockedProfiles';
import BuyRental from '../../legacy/Screens/BuyRental';
import AgreeToListLocation from './shootingLocation/AgreeToListLocation';
import BookingScreen from './shootingLocation/BookingScreen';
import BookingUI from './shootingLocation/BookingUI';
import DescribeServiceScreen from './shootingLocation/DescribeServiceScreen';
import FacilitiesScreen from './shootingLocation/FacilitiesScreen';
import FilmingRequirementsForm from './shootingLocation/FilmingRequirementsForm';
import Pricing from './shootingLocation/Pricing';
import ServiceNameScreen from './shootingLocation/ServiceNameScreen';
import ShootingLocationPage from './shootingLocation/ShootingLocation';
import ShootingLocationScreen from './shootingLocation/ShootingLocationScreen';
import Shootinglocatiopostnew from './shootingLocation/Shootinglocatiopostnew';
import SingleSelectList from './shootingLocation/SingleSelectList';
import FilmScreenModeling from './FilmScreenModeling';
import IndustryScreen from './IndustryScreen';
import AgreeToMarket from './marketplace/AgreeToMarket';
import CartBuy from './marketplace/cartBuy';
import FullviewBuy from './marketplace/FullviewBuy';
import FullviewRental from './marketplace/FullviewRental';
import MarketPlaceCatagory from './marketplace/MarketPlaceCatagory';
import MarketPlaceSubCategory from './marketplace/MarketPlaceSubCategory';
import MarketPost from './marketplace/MarketPost';
import ProjectByuser from './marketplace/ProjectByUser';
import SubProfession from './SubProfession';
import UserData from './UserData';
import UserProfileDetials from './UserProfileDetials';

import PropertyDetails from './shootingLocation/PropertyDetails';
import ShootingLocationScreen_outdoor from './shootingLocation/ShootingLocationScreen_outdoor';
import SingleSelectList_outdoor from './shootingLocation/SingleSelectList_outdoor';
import Chatbot from './marketplace/Chatbot';
import HotelDetailsScreen from './marketplace/HotelDetailsScreen';
import MediaUploader from './marketplace/MediaUploader';

import BookingUI_outdoor from './shootingLocation/BookingUI_outdoor';
import BusinessForm_Sh from './shootingLocation/BusinessForm_Sh';
import FavoriteDetails from './shootingLocation/FavoriteDetails';
import PaymentScreen from './shootingLocation/PaymentScreen';
import LocationInfoForm from './shootingLocation/shootinglocationoutdoorpost';
import { ShootingLocationList } from './shootingLocation/ShootingLocationList'
import VerifyBankDetailsScreen from './shootingLocation/VerifyBankDetailsScreen';
import AnimalSingleSelectList from './marketplace/AnimalSingleSelectList';
import BusinessFormformarket from './marketplace/BusinessFormformarket';
import MapIframe from './marketplace/MapIframe';
import PetCards from './marketplace/PetCards';
import SellerForm from './marketplace/SellerForm';
import ShopForm from './marketplace/ShopForm';
import VerificationForm from './marketplace/VerificationForm';
import WelcomeMarket from './marketplace/WelcomeMarket';
import Accessibility from './shootingLocation/Accessibility';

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
      <Stack.Screen name="ShootingLocationList" component={ShootingLocationList} />
      <Stack.Screen name="VerifyBankDetailsScreen" component={VerifyBankDetailsScreen} />
      <Stack.Screen name="Chatbot" component={Chatbot} />
      <Stack.Screen name="PropertyDetails" component={PropertyDetails} />
      <Stack.Screen name="SingleSelectList_outdoor" component={SingleSelectList_outdoor} />
      <Stack.Screen
        name="ShootingLocationScreen_outdoor"
        component={ShootingLocationScreen_outdoor}
      />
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
