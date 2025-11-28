import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Linking } from 'react-native';

import AllUserList from './../screens/chat/AllUserList';
import { navigationRef } from '../Screens/navigationService';
// import { setNavigationReady, setupNotificationListeners } from '../Screens/notificationHandler';
import { Timeline } from 'react-native-calendars';
import { SearchBar } from 'react-native-screens';
import ImageViewScreen from './../components/shared/ImageViewScreen.jsx';
import AgreeToListLocation from "./../../src/screens/marketplace/AgreeToListLocation";
import HotelDetailsScreen from "./../../src/screens/marketplace/HotelDetailsScreen";
import MapIframe from "./../../src/screens/marketplace/MapIframe";
import JobListingInnerSubCategory from "./../../src/screens/auditions/JobListingInnerSubCategory.jsx";
import MyCompanies from "./../../src/screens/auditions/MyCompanies";
import Accessibility from '../screens/marketplace/Accessibility';
import AgreeToMarket from '../screens/marketplace/AgreeToMarket';
import AnimalSingleSelectList from '../screens/marketplace/AnimalSingleSelectList';
import BookingScreen from '../screens/marketplace/BookingScreen';
import BookingUI from '../screens/marketplace/BookingUI';
import BookingUI_outdoor from '../screens/marketplace/BookingUI_outdoor';
import BusinessForm from '../screens/marketplace/BusinessForm';
import BusinessForm_Sh from '../screens/marketplace/BusinessForm_Sh';
import BusinessFormformarket from '../screens/marketplace/BusinessFormformarket';
import BuyProducts from '../screens/marketplace/BuyProducts';
import CartBuy from '../screens/marketplace/cartBuy';
import CartRental from '../screens/marketplace/CartRental';
import Chatbot from '../screens/marketplace/Chatbot';
import CheckOutBuy from '../screens/marketplace/CheckOutBuy';
import CountryPage from '../screens/marketplace/CountryPage';
import DescribeServiceScreen from '../screens/marketplace/DescribeServiceScreen';
import FacilitiesScreen from '../screens/marketplace/FacilitiesScreen';
import FavoriteDetails from '../screens/marketplace/FavoriteDetails';
import FilmingRequirementsForm from '../screens/marketplace/FilmingRequirementsForm';
import FilmScreenModeling from '../screens/marketplace/FilmScreenModeling';
import FullviewBuy from '../screens/marketplace/FullviewBuy';
import FullviewRental from '../screens/marketplace/FullviewRental';
import India from '../screens/marketplace/Industry';
import IndustryScreen from '../screens/marketplace/IndustryScreen';
import MarketPlaceCatagory from '../screens/marketplace/MarketPlaceCatagory';
import MarketPlaceSubCategory from '../screens/marketplace/MarketPlaceSubCategory';
import MarketPost from "../screens/marketplace/MarketPost.jsx";
import MediaUploader from '../screens/marketplace/MediaUploader';
import { default as PaymentScreen, default as PayUScreen } from '../screens/marketplace/PaymentScreen';
import PetCards from '../screens/marketplace/PetCards';
import Photo_Video from '../screens/marketplace/Photo_Video';
import PostProdcuts from '../screens/marketplace/PostProducts';
import Pricing from '../screens/marketplace/Pricing';
import ProjectByUser from '../screens/marketplace/ProjectByUser';
import PropertyDetails from '../screens/marketplace/PropertyDetails';
import RentalProducts from '../screens/marketplace/RentalProducts';
import SellerForm from '../screens/marketplace/SellerForm';
import ServiceNameScreen from '../screens/marketplace/ServiceNameScreen';
import ShootingLocationPage from '../screens/marketplace/ShootingLocation';
import ShootingLocationCardFullView from '../screens/marketplace/ShootingLocationCardFullView';
import {
  ShootingLocationList,
  ShootingLocationsFullView,
} from '../screens/marketplace/ShootingLocationList';
import LocationInfoForm from '../screens/marketplace/shootinglocationoutdoorpost';
import ShootinglocationPost2 from '../screens/marketplace/ShootinglocationPost2';
import ShootingLocationScreen from '../screens/marketplace/ShootingLocationScreen';
import ShootingLocationScreen_outdoor from '../screens/marketplace/ShootingLocationScreen_outdoor';
import DetailsScreen from '../screens/marketplace/ShootingLocationSub';
import ShootingLocationPostNew from '../screens/marketplace/Shootinglocatiopostnew';
import ShopForm from '../screens/marketplace/ShopForm';
import SingleSelectList from '../screens/marketplace/SingleSelectList';
import SingleSelectList_outdoor from '../screens/marketplace/SingleSelectList_outdoor';
import SubProfession from '../screens/marketplace/SubProfession';
import UserData from '../screens/marketplace/UserData';
import UserProfileDetials from '../screens/marketplace/UserProfileDetials';
import VerificationForm from '../screens/marketplace/VerificationForm';
import VerifyBankDetailsScreen from '../screens/marketplace/VerifyBankDetailsScreen';
import WelcomeMarket from '../screens/marketplace/WelcomeMarket';
import AppearanceMode from './../theme/AppearanceMode.jsx';
import AccountsTeamScreen from '../screens/auditions/AccountsTeam';
import ApplyPage from '../screens/auditions/Applypage';
import AssignedUsers from '../screens/auditions/AssignedUsers';
import AudditionPostView from '../screens/auditions/AudditionPostView';
import AuditionCart from '../screens/auditions/AuditionCart';
import AuditionCompanyDetail from '../screens/auditions/AuditionCompanyDetail';
import AuditionCompanyProfile from '../screens/auditions/AuditionCompanyProfile';
import AuditionPayment from '../screens/auditions/AuditionPayment';
import AuditionPostCard from '../screens/auditions/AuditionPostCard';
import AuditionRoot from '../screens/auditions/AuditionRoot';
import AuditionStatus from '../screens/auditions/AuditionStatus';
import BillSummary from '../screens/auditions/BillSummary';
import ChooseCountry from '../screens/auditions/ChooseCountry';
import CompanyRegisterFormOne from '../screens/auditions/CompanyRegisterFormOne';
import CompanyRegisterFormTwo from '../screens/auditions/CompanyRegisterFormTwo';
import ConfirmationScreen from '../screens/auditions/ConfirmationScreen';
import CreateAccessCode from '../screens/auditions/CreateAccessCode';
import CreateAudition from '../screens/auditions/CreateAudition';
import FloatingButton from '../screens/auditions/JobFormButton';
import JobListingCategory from '../screens/auditions/JobListingCategory';
import ListAudition from '../screens/auditions/ListAudition';
import ListingConfirmation from '../screens/auditions/ListingConfirmation';
import Postview from '../screens/auditions/Postview';
import ProjectDetailsForm from '../screens/auditions/ProjectDetailsForm';
import RegisterCompany from '../screens/auditions/RegisterCompany';
import SampleFeed from '../screens/auditions/sampleFeed';
import ScreenThree from '../screens/auditions/SThree';
import ScreenTwo from '../screens/auditions/STwo';
import Subcategory from '../screens/auditions/Subcategory';
import ViewCart from '../screens/auditions/ViewCart';
import BlockedProfiles from './../legacy/Screens/BlockedProfiles.jsx';
import BuyRental from './../legacy/Screens/BuyRental.jsx';
import ChatScreen from './../legacy/Screens/ChatScreen.jsx';
import ChatuserRoot from '../screens/chat/ChatUserRoot.jsx';
import Chatinputscreen from '../screens/chat/InboxRoot';
import VideoCallingScreen from '../screens/chat/VideoCallingScreen';
import VoiceCalling from '../screens/chat/VoiceCalling';
import ChatScreenListBuySell from '../legacy/Screens/ChatScreenListBuySell.jsx';
import ChatScreenMarket from '../legacy/Screens/ChatScreenMarket.jsx';
import ChatScreenShootingLocation from '../legacy/Screens/ChatScreenShootingLocation.jsx';
import FollowersList from '../legacy/Screens/FollowersList.jsx';
import FollowingList from '../legacy/Screens/FollowingList.jsx';
import GetBookingList from '../legacy/Screens/GetBookingList.jsx';

import ActionButton from '../screens/home/Actionbutton.jsx';
import CreateLinkPost from '../screens/home/CreatelinkPost';
import GoLive from '../screens/home/GoLive';
import GoLiveAudience from '../screens/home/GoLiveAudience';
import GoLiveHost from '../screens/home/GoLiveHost';
import LinkPost from '../screens/home/LinkPost';
import PaymentHome from '../screens/home/PaymentHome';
import Postcontainer from '../screens/home/Postcontainer.js';
import Postinputnew from '../screens/home/postinputnew';
import PromatePhoto from '../screens/home/PromatePhoto';
import Promote from '../screens/home/Promote';
import PromoteAgreement from '../screens/home/PromoteAgreement';
import PromoteEdit from '../screens/home/PromoteEdit';
import PromoteObjective from '../screens/home/PromoteObjective';
import Selectyourgoal from '../screens/home/Selectyourgoal';
import SocialMediaOptions from '../screens/home/SocialMediaOptions';
import Status from '../screens/home/Status';
import TagPeople from '../screens/home/Tagpeople';
import WatchLater from '../screens/home/WatchLater';
import HomeRoot from '../screens/home/HomeRoot';
import Postfeedcontainor from '../screens/home/postfeedcontainor';
import Posts from '../screens/home/Posts';

import IndustryUpdateDocs from '../legacy/Screens/IndustryUpdateDocs.jsx';
import IndustryUpdateOne from '../legacy/Screens/IndustryUpdateOne';
import IndustryUpdateTwo from '../legacy/Screens/IndustryUpdateTwo';
import linking from '../legacy/Screens/linking';
import MarketPlaceFullView from '../legacy/Screens/MarketPlaceFullView';
import AboutContent from '../screens/settings/AboutContent';
import Account_Settings from '../screens/settings/Account_Settings';
import Addmail from '../screens/settings/addMail';
import AddSecondMobileNumber from '../screens/settings/addSecondMobileNum';
import App_language from '../screens/settings/App_language';
import AuditionPostUserId from '../screens/settings/AuditionPostUserId';
import AuditionRequest from '../screens/settings/AuditionRequest';
import AuditionSetting from '../screens/settings/AuditionSetting';
import ChangePasswordScreen from '../screens/settings/ChangePasswordScreen';
import CookiesPolicy from '../screens/settings/CookiesPolicy';
import DeleteAccount from '../screens/settings/DeleteAccount';
import DeleteAccountReason from '../screens/settings/DeleteAccountReason';
import Help_Department from '../screens/settings/Help_Department';
import HelpAndSupport from '../screens/settings/Help_Support';
import Login_and_Password from '../screens/settings/Login_and_Password';
import Map from '../screens/settings/Map';
import Market_Place from '../screens/settings/Market_Place';
import MarketPlace from '../screens/settings/MarketPlace';
import MarketPlacePostByUser from '../screens/settings/MarketPlacePostByUser';
import MarketPlaceRequest from '../screens/settings/MarketPlaceRequest';
import MarketTermCondition from '../screens/settings/MarketTermCondition';
import PinnedPost from '../screens/settings/PinnedPost';
import PinnedProfile from '../screens/settings/PinnedProfile';
import PrivacyPolicyScreen from '../screens/settings/PrivacyPolicyScreen';
import ProfileDetails from '../screens/settings/ProfileDetails';
import PromotionTerms from '../screens/settings/PromotionTerms';
import ReportMail from '../screens/settings/ReportMail';
import Settings from '../screens/settings/Settings';
import Shooting_location from '../screens/settings/Shooting_location';
import ShootingLocationRentalTerms from '../screens/settings/ShootingLocationRentalTerms';
import ShootingLocationRequest from '../screens/settings/ShootingLocationRequest';
import ShootingLocationSetting from '../screens/settings/ShootingLocationSetting';
import {
  ShootingLocationUserId,
  ShootingLocationUserIdFullView,
} from '../screens/settings/ShootingLocationUserId';
import ShootingLocationUseridCardFullView from '../screens/settings/ShootingLocationUseridCardFullView';
import TaggedPost from '../screens/settings/TaggedPost';
import TermsAndLegalPolicies from '../screens/settings/TermsAndLegalPolicies';
import Termsofservice from '../screens/settings/Termsofservice';
import TermsofUse from '../screens/settings/TermsofUse';
import Verification_Issus from '../screens/settings/Verification_Issus';
import NotificationScreen from './../screens/notifications/NotificationScreen.jsx';
import Post from './../screens/home/Post.jsx';
import PostDetails from './../screens/home/PostDetails';
import ProjectByUserHomePage from '../legacy/Screens/RetryPaymentScreen.jsx';
import RetryPaymentScreen from './../legacy/Screens/RetryPaymentScreen.jsx';
import SearchScreen from './SearchScreen';
import ShootingLocationChatList from './ShootingLocationChatList';
import ShootingLocationFullView from './ShootingLocationFullView';
import Tabbar from './tabbar';
import UserProfile from "./../../src/legacy/Screens/UserProfile.jsx";
// import UserProfileCoverPic from './UserProfilecoverpic';
// import UserProfilefullview from './UserProfilefullview';
// import ProfileEditPage from '../screens/profile/ProfileEdit/EditRoot';
// import Profilepic_edit_page from '../screens/profile/ProfileEdit/ProfilePic';
// import BiographyEdit from '../screens/profile/BiographyEdit';
import CoverPicFullView from '../screens/profile/coverpicfullview';
import Myactive from '../screens/profile/Myactive';
// import MyActiveUserProfile from '../screens/profile/MyActiveUserProfile';
import ProfilePicFullView from '../screens/profile/profilepicfullview.jsx';
import ProfileRoot from '../screens/profile/ProfileRoot.jsx';
import Forgetpass from './../../src/screens/auth/ForgotPassword.jsx';
import ForgotPasswordSecondPage from './../../src/screens/auth/ForgotPasswordsecondpage.jsx';
import Login from './../../src/screens/auth/Login.jsx';
import ReportMailSignIn from './../../src/screens/auth/ReportMailSignIn.jsx';
import SignOut_Login from './../../src/screens/auth/signout_login.jsx';
import SignUp_Login from './../../src/screens/auth/signup_login.jsx';
import Industry_Ack from './../../src/screens/auth/Acknowledgement.jsx';
import General_Ack from './../../src/screens/auth/AcknowledgrmentGeneral.jsx';
import SignUpCountry from './../../src/screens/auth/G_S_Country.jsx';
import SignUpDob from './../../src/screens/auth/G_S_Dob.jsx';
import SignUpOne from './../../src/screens/auth/G_S_One.jsx';
import SignUpThree from './../../src/screens/auth/G_S_Three.jsx';
import SignUpTwo from './../../src/screens/auth/G_S_Two.jsx';
import Industry_S_Confirm from './../../src/screens/auth/I_S_Confirm.jsx';
import Industry_S_Five from './../../src/screens/auth/I_S_Five.jsx';
import Industry_S_Four from './../../src/screens/auth/I_S_Four.jsx';
import Industry_S_One from './../../src/screens/auth/I_S_One.jsx';
import Industry_S_Three from './../../src/screens/auth/I_S_Three.jsx';
import Industry_S_Two from './../../src/screens/auth/I_S_Two.jsx';
import LoadingScreen from './../../src/screens/auth/LoadinScreen.jsx';
import Logout from './../../src/screens/auth/Logout.jsx';
import Otp from './../../src/screens/auth/otp.jsx';
import Otp_GS from './../../src/screens/auth/otp_gs.jsx';
import ProfilePicture from './../../src/screens/auth/ProfilePicture.jsx';
import ProfilePictureIndustryUser from './../../src/screens/auth/ProfilePictureIU.jsx';
import SignUpRoot from './../../src/screens/auth/signUpRoot.jsx';
import Subscription from './../../src/screens/auth/Subscription.jsx';
import Terms_Conditions_Industry from './../../src/screens/auth/Term_Condition_Industry.jsx';
import Terms_Conditions from './../../src/screens/auth/TermsAndConditions.jsx';

const Stack = createNativeStackNavigator();

export default function Appnavigator() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        console.log('token', token);
        if (token) {
          setInitialRoute('Tabbar');
        } else {
          setInitialRoute('LoadingScreen');
        }
      } catch (error) {
        console.log('Error checking token:', error);
        setInitialRoute('Login');
      }
    };

    const handleDeepLink = event => {
      console.log('Deep link URL:', event.url);
    };

    const subscription = Linking.addEventListener('url', handleDeepLink);

    checkToken();
    // setupNotificationListeners();

    return () => {
      subscription.remove();
    };
  }, []);

  if (initialRoute === null) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      // onReady={() => setNavigationReady()}
      linking={linking}
    >
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="PostDetails" component={PostDetails} />
        <Stack.Screen component={LoadingScreen} name="LoadingScreen" />
        <Stack.Screen name="RetryPaymentScreen" component={RetryPaymentScreen} />
        <Stack.Screen name="HomeRoot" component={HomeRoot} />
        <Stack.Screen name="AuditionRoot" component={AuditionRoot} />
        <Stack.Screen name="ShootingLocationCardFullView" component={ShootingLocationCardFullView} />
        <Stack.Screen component={SignUpRoot} name="SignUpRoot" />
        <Stack.Screen component={Login} name="Login" />
        <Stack.Screen component={Tabbar} name="Tabbar" />
        <Stack.Screen component={Logout} name="Logout" />
        <Stack.Screen component={PinnedProfile} name="Pinned Profiles" />
        <Stack.Screen component={BlockedProfiles} name="Blocked Profiles" />
        <Stack.Screen component={MyActiveUserProfile} name="MyActiveUserProfile" />
        <Stack.Screen component={UserProfile} name="UserProfile" />
        <Stack.Screen component={HelpAndSupport} name="Help & Support" />
        <Stack.Screen component={TermsAndLegalPolicies} name="Terms of Legal Policies" />
        <Stack.Screen component={Settings} name="Settings" />
        <Stack.Screen component={ProfileEditPage} name="ProfileEditPage" />
        <Stack.Screen component={ProfileRoot} name="ProfileRoot" />
        <Stack.Screen component={Myactive} name="Myactive" />
        <Stack.Screen component={Profilepic_edit_page} name="Profilepic_edit_page" />
        <Stack.Screen component={BiographyEdit} name="BiographyEdit" />
        <Stack.Screen component={ChangePasswordScreen} name="ChangePasswordScreen" />
        <Stack.Screen component={GetBookingList} name="Booking List" />
        <Stack.Screen component={AddSecondMobileNumber} name="AddSecondMobileNumber" />
        <Stack.Screen component={Addmail} name="Addmail" />
        <Stack.Screen component={Map} name="Near to Me" />
        <Stack.Screen name="Help_Department" component={Help_Department} />
        <Stack.Screen name="Account_Settings" component={Account_Settings} />
        <Stack.Screen name="Login_and_Password" component={Login_and_Password} />
        <Stack.Screen name="Verification_Issus" component={Verification_Issus} />
        <Stack.Screen name="Shooting_location" component={Shooting_location} />
        <Stack.Screen name="Market_Place" component={Market_Place} />
        <Stack.Screen name="App_language" component={App_language} />
        <Stack.Screen component={ProfilePicFullView} name="ProfilePicFullView" />
        <Stack.Screen component={CoverPicFullView} name="coverpicfullview" />
        <Stack.Screen component={PinnedPost} name="PinnedPost" />
        <Stack.Screen component={SearchScreen} name="SearchScreen" />
        <Stack.Screen component={ProfileDetails} name="ProfileDetails" />
        <Stack.Screen component={ReportMail} name="ReportMail" />
        <Stack.Screen name="IndustryUpdateOne" component={IndustryUpdateOne} />
        <Stack.Screen name="IndustryUpdateTwo" component={IndustryUpdateTwo} />
        <Stack.Screen name="Industry_S_One" component={Industry_S_One} />
        <Stack.Screen name="Industry_S_Confirm" component={Industry_S_Confirm} />
        <Stack.Screen name="IndustryTwo" component={Industry_S_Two} />
        <Stack.Screen name="TaggedPost" component={TaggedPost} />
        <Stack.Screen name="MarketPlace" component={MarketPlace} />
        <Stack.Screen name="MarketPlaceRequest" component={MarketPlaceRequest} />
        <Stack.Screen name="ShootingLocationSetting" component={ShootingLocationSetting} />
        <Stack.Screen name="ShootingLocationRequest" component={ShootingLocationRequest} />
        <Stack.Screen name="ChatScreenListBuySell" component={ChatScreenListBuySell} />
        <Stack.Screen name="ChatScreenMarket" component={ChatScreenMarket} />
        <Stack.Screen name="ShootingLocationChatList" component={ShootingLocationChatList} />
        <Stack.Screen name="ChatScreenShootingLocation" component={ChatScreenShootingLocation} />
        <Stack.Screen name="MarketPlacePostByUser" component={MarketPlacePostByUser} />
        <Stack.Screen name="MarketPlaceFullView" component={MarketPlaceFullView} />
        <Stack.Screen name="ShootingLocationUserId" component={ShootingLocationUserId} />
        <Stack.Screen name="ShootingLocationUserIdFullView" component={ShootingLocationUserIdFullView} />
        <Stack.Screen name="ShootingLocationUseridCardFullView" component={ShootingLocationUseridCardFullView} />
        <Stack.Screen name="ShootingLocationFullView" component={ShootingLocationFullView} />
        <Stack.Screen name="AuditionSetting" component={AuditionSetting} />
        <Stack.Screen name="AuditionPostUserId" component={AuditionPostUserId} />
        <Stack.Screen name="AuditionRequest" component={AuditionRequest} />
        <Stack.Screen name="IndustryUpdateDocs" component={IndustryUpdateDocs} />
        <Stack.Screen name="PrivacyPolicyScreen" component={PrivacyPolicyScreen} />
        <Stack.Screen name="Termsofservice" component={Termsofservice} />
        <Stack.Screen name="CookiesPolicy" component={CookiesPolicy} />
        <Stack.Screen name="TermsofUse" component={TermsofUse} />
        <Stack.Screen name="PromotionTerms" component={PromotionTerms} />
        <Stack.Screen name="ShootingLocationRentalTerms" component={ShootingLocationRentalTerms} />
        <Stack.Screen name="MarketTermCondition" component={MarketTermCondition} />
        <Stack.Screen name="About" component={AboutContent} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccount} />
        <Stack.Screen name="DeleteAccountReason" component={DeleteAccountReason} />
        <Stack.Screen name="Selectyourgoal" component={Selectyourgoal} />
        <Stack.Screen name="AppearanceMode" component={AppearanceMode} />
        <Stack.Screen name="ChatScreen" component={ChatScreen} />
        <Stack.Screen name="AllUserList" component={AllUserList} />
        <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
        <Stack.Screen name="Post" component={Post} />
        <Stack.Screen name="AuditionStatus" component={AuditionStatus} />
        <Stack.Screen name="AuditionCompanyDetail" component={AuditionCompanyDetail} />
        <Stack.Screen component={FollowingList} name="FollowingList" />
        <Stack.Screen component={FollowersList} name="FollowersList" />
        <Stack.Screen name="BusinessForm" component={BusinessForm} />
        <Stack.Screen name="ShopForm" component={ShopForm} />
        <Stack.Screen name="VerificationForm" component={VerificationForm} />
        <Stack.Screen name="chatuser" component={ChatuserRoot} />
        <Stack.Screen name="chatinbox" component={Chatinputscreen} />
        <Stack.Screen name="userprofile" component={ProfileRoot} />
        <Stack.Screen name="VideoCallingScreen" component={VideoCallingScreen} />
        <Stack.Screen name="VoiceCalling" component={VoiceCalling} />
        <Stack.Screen name="Homecontents" component={Postfeedcontainor} />
        <Stack.Screen name="Posts" component={Posts} />
        <Stack.Screen name="profilepage" component={ProfileRoot} />
        <Stack.Screen name="GoLive" component={GoLive} />
        <Stack.Screen name="GoLiveHost" component={GoLiveHost} />
        <Stack.Screen name="GoLiveAudience" component={GoLiveAudience} />
        <Stack.Screen name="PromoteEdit" component={PromoteEdit} />
        <Stack.Screen name="Promote" component={Promote} />
        <Stack.Screen name="LinkPost" component={LinkPost} />
        <Stack.Screen name="WatchLater" component={WatchLater} />
        <Stack.Screen component={Postinputnew} name="postinputnew" />
        <Stack.Screen component={Postcontainer} name="Postcontainer" />
        <Stack.Screen component={ImageViewScreen} name="ImageViewScreen" />
        <Stack.Screen name="Status" component={Status} />
        <Stack.Screen component={BuyRental} name="BuyRental" />
        <Stack.Screen component={UserProfilefullview} name="UserProfilefullview" />
        <Stack.Screen component={UserProfileCoverPic} name="UserProfilecoverpic" />
        <Stack.Screen component={ProjectByUserHomePage} name="ProjectByUserHomePage" />
        <Stack.Screen component={TagPeople} name="Tagpeople" />
        <Stack.Screen component={ActionButton} name="Actionbutton" />
        <Stack.Screen component={SocialMediaOptions} name="SocialMediaOptions" />
        <Stack.Screen component={PromatePhoto} name="PromatePhoto" />
        <Stack.Screen name="PaymentHome" component={PaymentHome} options={{ title: 'PayU Integration' }} />
        <Stack.Screen name="PayUScreen" component={PayUScreen} options={{ title: 'PayU Payment' }} />
        <Stack.Screen name="PromoteAgreement" component={PromoteAgreement} />
        <Stack.Screen name="PromoteObjective" component={PromoteObjective} />
        <Stack.Screen name="CreateLinkPost" component={CreateLinkPost} />
        <Stack.Screen component={CountryPage} name="CountryPage" />
        <Stack.Screen component={India} name="Industry" />
        <Stack.Screen component={SubProfession} name="SubProfession" />
        <Stack.Screen component={IndustryScreen} name="ScreenOne" />
        <Stack.Screen component={Timeline} name="Home" />
        <Stack.Screen component={UserData} name="UserData" />
        <Stack.Screen component={MarketPost} name="MarketPost" />
        <Stack.Screen name="RentalProducts" component={RentalProducts} />
        <Stack.Screen name="BuyProducts" component={BuyProducts} />
        <Stack.Screen name="PostProducts" component={PostProdcuts} />
        <Stack.Screen name="CartRental" component={CartRental} />
        <Stack.Screen name="CheckOutBuy" component={CheckOutBuy} />
        <Stack.Screen name="CartBuy" component={CartBuy} />
        <Stack.Screen name="ShootingLocationPage" component={ShootingLocationPage} />
        <Stack.Screen name="DetailsScreen" component={DetailsScreen} />
        <Stack.Screen name="ShootinglocationPost2" component={ShootinglocationPost2} />
        <Stack.Screen component={UserProfileDetials} name="UserProfileDetials" />
        <Stack.Screen component={ProjectByUser} name="ProjectByuser" />
        <Stack.Screen component={BlockedProfiles} name="BlockedProfiles" />
        <Stack.Screen component={FullviewBuy} name="FullviewBuy" />
        <Stack.Screen component={FullviewRental} name="FullviewRental" />
        <Stack.Screen component={FilmScreenModeling} name="FilmScreenModeling" />
        <Stack.Screen name="Shootinglocatiopostnew" component={ShootingLocationPostNew} />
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
        <Stack.Screen name="ShootingLocationScreen_outdoor" component={ShootingLocationScreen_outdoor} />
        <Stack.Screen name="ShootingLocationList" component={ShootingLocationList} />
        <Stack.Screen name="ShootingLocationsFullView" component={ShootingLocationsFullView} />
        <Stack.Screen name="HotelDetailsScreen" component={HotelDetailsScreen} />
        <Stack.Screen name="MediaUploader" component={MediaUploader} />
        <Stack.Screen name="BusinessForm_Sh" component={BusinessForm_Sh} />
        <Stack.Screen name="PetCards" component={PetCards} />
        <Stack.Screen name="AnimalSingleSelectList" component={AnimalSingleSelectList} />
        <Stack.Screen name="MapIframe" component={MapIframe} />
        <Stack.Screen name="BusinessFormformarket" component={BusinessFormformarket} />
        <Stack.Screen name="SellerForm" component={SellerForm} />
        <Stack.Screen name="WelcomeMarket" component={WelcomeMarket} />
        <Stack.Screen name="BookingUI_outdoor" component={BookingUI_outdoor} />
        <Stack.Screen name="LocationInfoForm" component={LocationInfoForm} />
        <Stack.Screen name="FavoriteDetails" component={FavoriteDetails} />
        <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
        <Stack.Screen component={SignUpOne} name="SignUpOne" />
        <Stack.Screen component={SignUpTwo} name="SignUpTwo" />
        <Stack.Screen component={SignUpThree} name="SignUpThree" />
        <Stack.Screen component={Industry_S_One} name="IndustryOne" />
        <Stack.Screen component={Industry_S_Three} name="IndustryThree" />
        <Stack.Screen component={Industry_S_Four} name="IndustryFour" />
        <Stack.Screen component={Industry_S_Five} name="IndustryFive" />
        <Stack.Screen component={Industry_Ack} name="IndustryAck" />
        <Stack.Screen component={Subscription} name="Subscription" />
        <Stack.Screen component={Terms_Conditions} name="Terms&Conditions" />
        <Stack.Screen name="SignUpLogin" component={SignUp_Login} />
        <Stack.Screen name="SignOutLogin" component={SignOut_Login} />
        <Stack.Screen name="Otp" component={Otp} />
        <Stack.Screen name="Otp_GS" component={Otp_GS} />
        <Stack.Screen name="Forgetpass" component={Forgetpass} />
        <Stack.Screen name="ForgotPasswordsecondpage" component={ForgotPasswordSecondPage} />
        <Stack.Screen name="changePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="GeneralAck" component={General_Ack} />
        <Stack.Screen name="Terms_Conditions_Industry" component={Terms_Conditions_Industry} />
        <Stack.Screen name="SignUpDob" component={SignUpDob} />
        <Stack.Screen name="SignUpCountry" component={SignUpCountry} />
        <Stack.Screen component={ProfilePicture} name="ProfilePicture" />
        <Stack.Screen component={ProfilePictureIndustryUser} name="ProfilePictureIndustryUser" />
        <Stack.Screen component={ReportMailSignIn} name=" ReportMailSignIn" />
        <Stack.Screen name="CreateAccessCode" component={CreateAccessCode} />
        <Stack.Screen name="AssignedUsers" component={AssignedUsers} />
        <Stack.Screen name="FloatingButton" component={FloatingButton} />
        <Stack.Screen name="SearchBars" component={SearchBar} />
        <Stack.Screen name="Timeline" component={Timeline} />
        <Stack.Screen name="AccountsTeamScreen" component={AccountsTeamScreen} />
        <Stack.Screen name="ScreenTwo" component={ScreenTwo} />
        <Stack.Screen name="ScreenThree" component={ScreenThree} />
        <Stack.Screen name="Postview" component={Postview} />
        <Stack.Screen name="SampleFeed" component={SampleFeed} />
        <Stack.Screen name="AudditionPostView" component={AudditionPostView} />
        <Stack.Screen name="Applypage" component={ApplyPage} />
        <Stack.Screen name="Subcategory" component={Subcategory} />
        <Stack.Screen name="ListAudition" component={ListAudition} />
        <Stack.Screen name="MyCompanies" component={MyCompanies} />
        <Stack.Screen name="RegisterCompany" component={RegisterCompany} />
        <Stack.Screen name="CompanyRegisterForm" component={CompanyRegisterFormOne} />
        <Stack.Screen name="CompanyRegisterFormTwo" component={CompanyRegisterFormTwo} />
        <Stack.Screen name="ConfirmationScreen" component={ConfirmationScreen} />
        <Stack.Screen name="CreateAudition" component={CreateAudition} />
        <Stack.Screen name="JobListingCategory" component={JobListingCategory} />
        <Stack.Screen name="JobListingInnerSubCategory" component={JobListingInnerSubCategory} />
        <Stack.Screen name="AuditionCart" component={AuditionCart} />
        <Stack.Screen name="ViewCart" component={ViewCart} />
        <Stack.Screen name="ChooseCountry" component={ChooseCountry} />
        <Stack.Screen name="ListingConfirmation" component={ListingConfirmation} />
        <Stack.Screen name="ProjectDetailsForm" component={ProjectDetailsForm} />
        <Stack.Screen name="AuditionCompanyProfile" component={AuditionCompanyProfile} />
        <Stack.Screen name="AuditionPostCard" component={AuditionPostCard} />
        <Stack.Screen name="AuditionPayment" component={AuditionPayment} />
        <Stack.Screen name="BillSummary" component={BillSummary} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}