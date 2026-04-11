import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
// import { setNavigationReady } from '../../src/legacy/Screens/notificationHandler.jsx';
import AudioCall from '../agora/AudioCall.jsx';
import FollowersList from '../legacy/Screens/FollowersList.jsx';
import FollowingList from '../legacy/Screens/FollowingList.jsx';
import GetBookingList from '../legacy/Screens/GetBookingList.jsx';
import linking from '../legacy/Screens/linking';
import { navigationRef } from '../legacy/Screens/navigationService';
import ProjectByUserHomePage from '../legacy/Screens/RetryPaymentScreen.jsx';
import CountryPage from '../screens/allSearch/CountryPage.jsx';
import India from '../screens/allSearch/Industry.jsx';
import IndustryScreen from '../screens/allSearch/IndustryScreen.jsx';
import BuyProducts from '../screens/allSearch/marketplace/BuyProducts.jsx';
import CartBuy from '../screens/allSearch/marketplace/cartBuy.jsx';
import CartRental from '../screens/allSearch/marketplace/CartRental.jsx';
import Chatbot from '../screens/allSearch/marketplace/Chatbot.jsx';
import CheckOutBuy from '../screens/allSearch/marketplace/CheckOutBuy.jsx';
import MarketPost from '../screens/allSearch/marketplace/MarketPost.jsx';
import PostProdcuts from '../screens/allSearch/marketplace/PostProducts.jsx';
import ProjectByUser from '../screens/allSearch/marketplace/ProjectByUser.jsx';
import RentalProducts from '../screens/allSearch/marketplace/RentalProducts.jsx';
import Accessibility from '../screens/allSearch/shootingLocation/Accessibility.jsx';
import AddReviewScreen from "../screens/allSearch/shootingLocation/AddReviewScreen";
import AgreeToListLocation from '../screens/allSearch/shootingLocation/AgreeToListLocation.jsx';
import AllReviewsScreen from '../screens/allSearch/shootingLocation/AllReviewsScreen';
import BookingSummaryScreen from '../screens/allSearch/shootingLocation/BookingSummaryScreen';
import BusinessForm_Sh from '../screens/allSearch/shootingLocation/BusinessForm_Sh.jsx';
import DescribeServiceScreen from '../screens/allSearch/shootingLocation/DescribeServiceScreen.jsx';
import FacilitiesScreen from '../screens/allSearch/shootingLocation/FacilitiesScreen.jsx';
import FilmingRequirementsForm from '../screens/allSearch/shootingLocation/FilmingRequirementsForm.jsx';
import Pricing from '../screens/allSearch/shootingLocation/Pricing.jsx';
import PropertyDetails from '../screens/allSearch/shootingLocation/PropertyDetails.jsx';
import ServiceNameScreen from '../screens/allSearch/shootingLocation/ServiceNameScreen.jsx';
import ShootingLocation from '../screens/allSearch/shootingLocation/ShootingLocation.jsx';
import ShootingLocationDetail from '../screens/allSearch/shootingLocation/ShootingLocationDetail.jsx';
import { ShootingLocationList } from '../screens/allSearch/shootingLocation/ShootingLocationList.jsx';
import ShootingLocationScreen from '../screens/allSearch/shootingLocation/ShootingLocationScreen.jsx';
import ShootingLocationScreen_outdoor from '../screens/allSearch/shootingLocation/ShootingLocationScreen_outdoor.jsx';
import ShootingLocationPostNew from '../screens/allSearch/shootingLocation/Shootinglocatiopostnew.jsx';
import SingleSelectList from '../screens/allSearch/shootingLocation/SingleSelectList.jsx';
import SingleSelectList_outdoor from '../screens/allSearch/shootingLocation/SingleSelectList_outdoor.jsx';
import VerifyBankDetailsScreen from '../screens/allSearch/shootingLocation/VerifyBankDetailsScreen.jsx';
import SubProfession from '../screens/allSearch/SubProfession.jsx';
import UserData from '../screens/allSearch/UserData.jsx';
import UserProfileDetials from '../screens/allSearch/UserProfileDetials.jsx';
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
import ListAudition from '../screens/auditions/ListAudition';
import ListingConfirmation from '../screens/auditions/ListingConfirmation';
import Postview from '../screens/auditions/Postview';
import ProjectDetailsForm from '../screens/auditions/ProjectDetailsForm';
import RegisterCompany from '../screens/auditions/RegisterCompany';
import Subcategory from '../screens/auditions/Subcategory';
import ViewCart from '../screens/auditions/ViewCart';
import ChatScreen from '../screens/chat/ChatScreen.jsx';
import ChatuserRoot from '../screens/chat/ChatUserRoot.jsx';
import Reactors from '../screens/home/Reactors.jsx';
import BlockedProfiles from './../legacy/Screens/BlockedProfiles';
import Tabbar from './../navigation/tabbar.jsx';
import PaymentScreen from './../screens/allSearch/shootingLocation/PaymentScreen.jsx';
import CreatePassword from './../screens/auth/CreatePassword.jsx';
import AllUserList from './../screens/chat/AllUserList';
import History from './../screens/chat/History.jsx';

import IndustryUpdateOne from "../navigation/IndustryUpdateOne";
import IndustryUpdateTwo from "../navigation/IndustryUpdateTwo";
import LocationInfoForm from '../screens/allSearch/shootingLocation//shootinglocationoutdoorpost';
import FavoriteDetails from '../screens/allSearch/shootingLocation/FavoriteDetails.jsx';
import PayUScreen from '../screens/auditions/PayUScreen.jsx';
import CallScreen from '../screens/chat/CallScreen.js';
import IncomingCallScreen from '../screens/chat/IncomingCallScreen.js';
import ActionButton from '../screens/home/Actionbutton.jsx';
import CreateLinkPost from '../screens/home/CreatelinkPost';
import GoLive from '../screens/home/GoLive';
import GoLiveAudience from '../screens/home/GoLiveAudience';
import GoLiveHost from '../screens/home/GoLiveHost';
import HomeRoot from '../screens/home/HomeRoot';
import LinkPost from '../screens/home/LinkPost';
import PaymentHome from '../screens/home/PaymentHome';
import Postcontainer from '../screens/home/Postcontainer.js';
import Postfeedcontainor from '../screens/home/postfeedcontainor';
import Postinputnew from '../screens/home/postinputnew';
import PromatePhoto from '../screens/home/PromatePhoto';
import Selectyourgoal from '../screens/home/Selectyourgoal';
import SocialMediaOptions from '../screens/home/SocialMediaOptions';
import TagPeople from '../screens/home/Tagpeople';
import WatchLater from '../screens/home/WatchLater';
import CoverPicFullView from '../screens/profile/coverpicfullview';
import EditEmailScreen from "../screens/profile/EditEmailScreen";
import Myactive from '../screens/profile/Myactive';
import PrivacyScreen from "../screens/profile/PrivacyScreen";
import ProfilePicFullView from '../screens/profile/profilepicfullview.jsx';
import ProfileRoot from '../screens/profile/ProfileRoot.jsx';
import PromoteBudgetPage from '../screens/promote/PromoteBudgetPage.jsx';
import PromoteBusinessAddress from '../screens/promote/PromoteBusinessAddress.jsx';
import PromoteChatLinkPage from '../screens/promote/PromoteChatLinkPage.jsx';
import PromoteDetails from '../screens/promote/PromoteDetails.jsx';
import PromoteObjective from '../screens/promote/PromoteObjective.jsx';
import PromotePayment from '../screens/promote/PromotePayment.jsx';
import PromoteRecentPosts from '../screens/promote/PromoteRecentPosts.jsx';
import AboutContent from '../screens/settings/AboutContent';
import Account_Settings from '../screens/settings/Account_Settings';
import Addmail from '../screens/settings/addMail';
import AddSecondMobileNumber from '../screens/settings/addSecondMobileNum';
import App_language from '../screens/settings/App_language';
import AuditionPostUserId from '../screens/settings/AuditionPostUserId';
import AuditionRequest from '../screens/settings/AuditionRequest';
import AuditionSetting from '../screens/settings/AuditionSetting';
import ChangePasswordScreen from '../screens/settings/ChangePasswordScreen';
import ClientOrdersScreen from '../screens/settings/ClientOrdersScreen';
import CookiesPolicy from '../screens/settings/CookiesPolicy';
import DeleteAccount from '../screens/settings/DeleteAccount';
import DeleteAccountReason from '../screens/settings/DeleteAccountReason';
import Help_Department from '../screens/settings/Help_Department';
import HelpAndSupport from '../screens/settings/Help_Support';
import HelpDepartment from "../screens/settings/HelpDepartment";
import Login_and_Password from '../screens/settings/Login_and_Password';
import Map from '../screens/settings/Map';
import Market_Place from '../screens/settings/Market_Place';
import MarketPlace from '../screens/settings/MarketPlace';
import MarketPlacePostByUser from '../screens/settings/MarketPlacePostByUser';
import MarketPlaceRequest from '../screens/settings/MarketPlaceRequest';
import MarketTermCondition from '../screens/settings/MarketTermCondition';
import Myprofiledetails from "../screens/settings/Myprofiledetails";
import PinnedPost from '../screens/settings/PinnedPost';
import PinnedProfile from '../screens/settings/PinnedProfile';
import PrivacyPolicy from '../screens/settings/PrivacyPolicy';
import PrivacyPolicyScreen from '../screens/settings/PrivacyPolicyScreen';
import ProfileDetails from '../screens/settings/ProfileDetails';
import PromotionTerms from '../screens/settings/PromotionTerms';
import ReportMail from '../screens/settings/ReportMail';
import SecurityQuestion from '../screens/settings/SecurityQuestion.jsx';
import SecurityQuestionEdit from '../screens/settings/SecurityQuestionEdit.jsx';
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
import supportdepartment from "../screens/settings/supportdepartment";
import TaggedPost from '../screens/settings/TaggedPost';
import TermsAndLegalPolicies from '../screens/settings/TermsAndLegalPolicies';
import Termsofservice from '../screens/settings/Termsofservice';
import TermsofUse from '../screens/settings/TermsofUse';
import TermsScreen from '../screens/settings/TermsScreen';
import { connectSocket } from './../../src/agora/SocketService.jsx';
import VideoUpgradeModal from './../../src/agora/VideoUpgradeModal.jsx';
import MyCompanies from "./../../src/screens/auditions/MyCompanies";
import General_Ack from './../../src/screens/auth/AcknowledgrmentGeneral.jsx';
import Forgetpass from './../../src/screens/auth/ForgotPassword.jsx';
import ForgotPasswordSecondPage from './../../src/screens/auth/ForgotPasswordsecondpage.jsx';
import SignUpCountry from './../../src/screens/auth/G_S_Country.jsx';
import LoadingScreen from './../../src/screens/auth/LoadinScreen.jsx';
import Logout from './../../src/screens/auth/Logout.jsx';
import Otp from './../../src/screens/auth/otp.jsx';
import Otp_GS from './../../src/screens/auth/otp_gs.jsx';
import ProfilePicture from './../../src/screens/auth/ProfilePicture.jsx';
import ProfilePictureIndustryUser from './../../src/screens/auth/ProfilePictureIU.jsx';
import SignUpThree from './../../src/screens/auth/RegisterProfilePic.jsx';
import ReportMailSignIn from './../../src/screens/auth/ReportMailSignIn.jsx';
import SignOut_Login from './../../src/screens/auth/signout_login.jsx';
import SignUp_Login from './../../src/screens/auth/signup_login.jsx';
import SignUpRoot from './../../src/screens/auth/signUpRoot.jsx';
import Subscription from './../../src/screens/auth/Subscription.jsx';
import Terms_Conditions_Industry from './../../src/screens/auth/Term_Condition_Industry.jsx';
import Terms_Conditions from './../../src/screens/auth/TermsAndConditions.jsx';
import GroupAudioCall from "./../agora/GroupCall.jsx";
import RetryPaymentScreen from './../legacy/Screens/RetryPaymentScreen.jsx';
import Forgotpasswordscreen from './../screens/auth/Forgotpasswordscreen.jsx';
import Login from './../screens/auth/Login.jsx';
import VerifyIdentity from './../screens/auth/VerifyIdentity.jsx';
import CallFloatingBar from './../screens/chat/CallFloatingBar.jsx';
import VoiceCallScreen from './../screens/chat/VoiceCallScreen.js';
import PostDetails from './../screens/home/PostDetails';
import NotificationScreen from './../screens/notifications/NotificationScreen.jsx';
import PaymentStatus from './../screens/promote/PaymentStatus.jsx';
import SearchScreen from './../screens/shared/SearchScreen.jsx';
import AppearanceMode from './../theme/AppearanceMode.jsx';
const Stack = createNativeStackNavigator();

export default function Appnavigator() {
  const [initialRoute, setInitialRoute] = useState(null);

  const initSocketFromStorage = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const sessionToken = await AsyncStorage.getItem('token');

      if (userId && sessionToken) {
        console.log('🔌 Reconnecting socket from storage...', userId);

        connectSocket(Number(userId), sessionToken);
      } else {
        console.log('⚠️ No socket credentials found');
      }
    } catch (e) {
      console.log('❌ Socket init error:', e);
    }
  };
  

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        console.log('token', token);
        if (token) {
          setInitialRoute('Tabbar');
          setTimeout(() => {
            initSocketFromStorage();
          }, 500);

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
    <>
    <NavigationContainer
      ref={(ref) => {
        navigationRef.current = ref;

        // 🔥 ADD THIS LINE
        global.navigationRef = navigationRef;
      }}
      linking={linking}
    >
      {/* <CallRouter /> */}
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="PostDetails" component={PostDetails} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Forgotpasswordscreen" component={Forgotpasswordscreen} />
        <Stack.Screen name="VerifyIdentity" component={VerifyIdentity} />
        <Stack.Screen component={LoadingScreen} name="LoadingScreen" />
        <Stack.Screen name="RetryPaymentScreen" component={RetryPaymentScreen} />
        <Stack.Screen name="HomeRoot" component={HomeRoot} />
        <Stack.Screen name="AuditionRoot" component={AuditionRoot} />
        <Stack.Screen name="ShootingLocationCardFullView" component={ShootingLocationUseridCardFullView} />
        <Stack.Screen component={SignUpRoot} name="SignUpRoot" />
        <Stack.Screen component={Tabbar} name="Tabbar" />
        <Stack.Screen component={Logout} name="Logout" />
        <Stack.Screen component={PinnedProfile} name="Pinned Profiles" />
        <Stack.Screen component={BlockedProfiles} name="Blocked Profiles" />
        <Stack.Screen component={HelpAndSupport} name="Help & Support" />
        <Stack.Screen component={TermsAndLegalPolicies} name="Terms of Legal Policies" />
        <Stack.Screen component={Settings} name="Settings" />
        <Stack.Screen component={ProfileRoot} name="ProfileRoot" />
        <Stack.Screen component={Myactive} name="Myactive" />
        <Stack.Screen component={ChangePasswordScreen} name="ChangePasswordScreen" />
        <Stack.Screen component={GetBookingList} name="Booking List" />
        <Stack.Screen component={AddSecondMobileNumber} name="AddSecondMobileNumber" />
        <Stack.Screen component={Addmail} name="Addmail" />
        <Stack.Screen component={SecurityQuestion} name="SecurityQuestion" />
        <Stack.Screen component={SecurityQuestionEdit} name='SecurityQuestionEdit' />
        <Stack.Screen component={Map} name="Near to Me" />
        <Stack.Screen name="Help_Department" component={Help_Department} />
        <Stack.Screen name="Account_Settings" component={Account_Settings} />
        <Stack.Screen name="Login_and_Password" component={Login_and_Password} />
        <Stack.Screen name="Shooting_location" component={Shooting_location} />
        <Stack.Screen name="Market_Place" component={Market_Place} />
        <Stack.Screen name="App_language" component={App_language} />
        <Stack.Screen component={ProfilePicFullView} name="ProfilePicFullView" />
        <Stack.Screen component={CoverPicFullView} name="coverpicfullview" />
        <Stack.Screen component={PinnedPost} name="PinnedPost" />
        <Stack.Screen component={SearchScreen} name="SearchScreen" />
        <Stack.Screen component={ProfileDetails} name="ProfileDetails" />
        <Stack.Screen component={ReportMail} name="ReportMail" />
        <Stack.Screen component={ShootingLocationDetail} name="ShootingLocationDetail" />
        <Stack.Screen component={BookingSummaryScreen} name='BookingSummaryScreen' />
        <Stack.Screen name="AuditionCompanyDetail" component={AuditionCompanyDetail} />
        <Stack.Screen name="TaggedPost" component={TaggedPost} />
        <Stack.Screen name="MarketPlace" component={MarketPlace} />
        <Stack.Screen name="ShootingLocationList" component={ShootingLocationList} />
        <Stack.Screen name="MarketPlaceRequest" component={MarketPlaceRequest} />
        <Stack.Screen name="ShootingLocationSetting" component={ShootingLocationSetting} />
        <Stack.Screen name="ShootingLocationRequest" component={ShootingLocationRequest} />
        <Stack.Screen name="MarketPlacePostByUser" component={MarketPlacePostByUser} />
        <Stack.Screen name="ShootingLocationUserId" component={ShootingLocationUserId} />
        <Stack.Screen name="ShootingLocationUserIdFullView" component={ShootingLocationUserIdFullView} />
        <Stack.Screen name="ShootingLocationUseridCardFullView" component={ShootingLocationUseridCardFullView} />
        <Stack.Screen name="AuditionSetting" component={AuditionSetting} />
        <Stack.Screen name="AuditionPostUserId" component={AuditionPostUserId} />
        <Stack.Screen name="AuditionRequest" component={AuditionRequest} />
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
        <Stack.Screen name="AuditionStatus" component={AuditionStatus} />
        <Stack.Screen component={FollowingList} name="FollowingList" />
        <Stack.Screen component={FollowersList} name="FollowersList" />
        <Stack.Screen name="chatuser" component={ChatuserRoot} />
        <Stack.Screen name="userprofile" component={ProfileRoot} />
        <Stack.Screen name="Homecontents" component={Postfeedcontainor} />
        <Stack.Screen name="profilepage" component={ProfileRoot} />
        <Stack.Screen name="GoLive" component={GoLive} />
        <Stack.Screen name="GoLiveHost" component={GoLiveHost} />
        <Stack.Screen name="GoLiveAudience" component={GoLiveAudience} />
        <Stack.Screen name="LinkPost" component={LinkPost} />
        <Stack.Screen name="WatchLater" component={WatchLater} />
        <Stack.Screen component={Postinputnew} name="postinputnew" />
        <Stack.Screen component={Postcontainer} name="Postcontainer" />
        <Stack.Screen component={ProjectByUserHomePage} name="ProjectByUserHomePage" />
        <Stack.Screen component={TagPeople} name="Tagpeople" options={{ presentation: 'modal' }} />
        <Stack.Screen component={ActionButton} name="Actionbutton" />
        <Stack.Screen component={SocialMediaOptions} name="SocialMediaOptions" />
        <Stack.Screen component={PromatePhoto} name="PromatePhoto" />
        <Stack.Screen component={PromoteDetails} name="PromoteDetails" />
        <Stack.Screen component={PromoteRecentPosts} name="PromoteRecentPosts" />
        <Stack.Screen name="PaymentHome" component={PaymentHome} options={{ title: 'PayU Integration' }} />
        <Stack.Screen name="PromotePayment" component={PromotePayment} />
        <Stack.Screen name="PromoteObjective" component={PromoteObjective} />
        <Stack.Screen name="PromoterChatLinkPage" component={PromoteChatLinkPage} />
        <Stack.Screen name="PromoteBusinessAddress" component={PromoteBusinessAddress} />
        <Stack.Screen name="PromoteBudgetPage" component={PromoteBudgetPage} />
        <Stack.Screen name="CreateLinkPost" component={CreateLinkPost} />
        <Stack.Screen component={CountryPage} name="CountryPage" />
        <Stack.Screen component={India} name="Industry" />
        <Stack.Screen component={SubProfession} name="SubProfession" />
        <Stack.Screen component={IndustryScreen} name="ScreenOne" />
        <Stack.Screen component={UserData} name="UserData" />
        <Stack.Screen component={MarketPost} name="MarketPost" />
        <Stack.Screen name="RentalProducts" component={RentalProducts} />
        <Stack.Screen name="BuyProducts" component={BuyProducts} />
        <Stack.Screen name="PostProducts" component={PostProdcuts} />
        <Stack.Screen name="CartRental" component={CartRental} />
        <Stack.Screen name="CheckOutBuy" component={CheckOutBuy} />
        <Stack.Screen name="CartBuy" component={CartBuy} />
        <Stack.Screen name="ShootingLocation" component={ShootingLocation} />
        <Stack.Screen name="AllReviewsScreen" component={AllReviewsScreen} />
        <Stack.Screen name="AddReviewScreen" component={AddReviewScreen} />
        <Stack.Screen name='FavoriteDetails' component={FavoriteDetails} />
        <Stack.Screen component={UserProfileDetials} name="UserProfileDetials" />
        <Stack.Screen component={ProjectByUser} name="ProjectByuser" />
        <Stack.Screen component={BlockedProfiles} name="BlockedProfiles" />
        <Stack.Screen component={SignUpThree} name="SignUpThree" />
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
        <Stack.Screen name="SignUpCountry" component={SignUpCountry} />
        <Stack.Screen component={ProfilePicture} name="ProfilePicture" />
        <Stack.Screen component={ProfilePictureIndustryUser} name="ProfilePictureIndustryUser" />
        <Stack.Screen component={ReportMailSignIn} name="ReportMailSignIn" />
        <Stack.Screen name="CreateAccessCode" component={CreateAccessCode} />
        <Stack.Screen name="AssignedUsers" component={AssignedUsers} />
        <Stack.Screen name="Postview" component={Postview} />
        <Stack.Screen name="AudditionPostView" component={AudditionPostView} />
        <Stack.Screen name="Subcategory" component={Subcategory} />
        <Stack.Screen name="ListAudition" component={ListAudition} />
        <Stack.Screen name="MyCompanies" component={MyCompanies} />
        <Stack.Screen name="RegisterCompany" component={RegisterCompany} />
        <Stack.Screen name="CompanyRegisterForm" component={CompanyRegisterFormOne} />
        <Stack.Screen name="CompanyRegisterFormTwo" component={CompanyRegisterFormTwo} />
        <Stack.Screen name="ConfirmationScreen" component={ConfirmationScreen} />
        <Stack.Screen name="CreateAudition" component={CreateAudition} />
        <Stack.Screen name="AuditionCart" component={AuditionCart} />
        <Stack.Screen name="ViewCart" component={ViewCart} />
        <Stack.Screen name="ChooseCountry" component={ChooseCountry} />
        <Stack.Screen name="ListingConfirmation" component={ListingConfirmation} />
        <Stack.Screen name="ProjectDetailsForm" component={ProjectDetailsForm} />
        <Stack.Screen name="AuditionCompanyProfile" component={AuditionCompanyProfile} />
        <Stack.Screen name="AuditionPostCard" component={AuditionPostCard} />
        <Stack.Screen name="AuditionPayment" component={AuditionPayment} />
        <Stack.Screen name="BillSummary" component={BillSummary} />
        <Stack.Screen name="History" component={History} />
        <Stack.Screen name='ClientOrdersScreen' component={ClientOrdersScreen} />
        <Stack.Screen name="PaymentStatus" component={PaymentStatus} />
        <Stack.Screen name="GroupAudioCall" component={GroupAudioCall} />
        <Stack.Screen name="AudioCall" component={AudioCall} />
        <Stack.Screen name="AgreeToListLocation" component={AgreeToListLocation} />
        <Stack.Screen name="Shootinglocatiopostnew" component={ShootingLocationPostNew} />
        <Stack.Screen name="SingleSelectList" component={SingleSelectList} />
        <Stack.Screen name="SingleSelectList_outdoor" component={SingleSelectList_outdoor} />
        <Stack.Screen name="ShootingLocationScreen" component={ShootingLocationScreen} />
        <Stack.Screen name="ServiceNameScreen" component={ServiceNameScreen} />
        <Stack.Screen name="DescribeServiceScreen" component={DescribeServiceScreen} />
        <Stack.Screen name="FacilitiesScreen" component={FacilitiesScreen} />
        <Stack.Screen name="FilmingRequirementsForm" component={FilmingRequirementsForm} />
        <Stack.Screen name="Accessibility" component={Accessibility} />
        <Stack.Screen name="Pricing" component={Pricing} />
        <Stack.Screen name="VerifyBankDetailsScreen" component={VerifyBankDetailsScreen} />
        <Stack.Screen name="Chatbot" component={Chatbot} />
        <Stack.Screen name="PropertyDetails" component={PropertyDetails} />
        <Stack.Screen name="ShootingLocationScreen_outdoor" component={ShootingLocationScreen_outdoor} />
        <Stack.Screen name="BusinessForm_Sh" component={BusinessForm_Sh} />
        <Stack.Screen name='LocationInfoForm' component={LocationInfoForm} />
        <Stack.Screen name='IndustryUpdateOne' component={IndustryUpdateOne} />
        <Stack.Screen name='IndustryUpdateTwo' component={IndustryUpdateTwo} />
        <Stack.Screen name='CreatePassword' component={CreatePassword} />
        <Stack.Screen name='PaymentScreen' component={PaymentScreen} />
        <Stack.Screen name="Reactors" component={Reactors} />
        <Stack.Screen name="PayUScreen" component={PayUScreen} />
        <Stack.Screen name='TermsScreen' component={TermsScreen} />
        <Stack.Screen name='PrivacyPolicy' component={PrivacyPolicy} />
        <Stack.Screen name='HelpDepartment' component={HelpDepartment} />
        <Stack.Screen name='supportdepartment' component={supportdepartment} />
        <Stack.Screen name='Myprofiledetails' component={Myprofiledetails} />
        <Stack.Screen name='EditEmailScreen' component={EditEmailScreen} />
        <Stack.Screen name='PrivacyScreen' component={PrivacyScreen} />

        {/* //New  Call */}
        <Stack.Screen
          name="IncomingCall"
          component={IncomingCallScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CallScreen"
          component={CallScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="VoiceCall"
          component={VoiceCallScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="VideoUpgradeModal"
          component={VideoUpgradeModal}
          options={{ headerShown: false, presentation: 'transparentModal' }}
        />

      </Stack.Navigator>
    </NavigationContainer>
     <CallFloatingBar />
    </>
  );
}