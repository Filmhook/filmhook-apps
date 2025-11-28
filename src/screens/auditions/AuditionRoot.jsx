import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AccountsTeamScreen from './AccountsTeam';
import Applypage from './Applypage';
import AudditionPostView from './AudditionPostView';
import CompanyRegisterFormOne from './CompanyRegisterFormOne';
import CompanyRegisterFormTwo from './CompanyRegisterFormTwo';
import ConfirmationScreen from './ConfirmationScreen';
import CreateAudition from './CreateAudition';
import Timeline from './Feeds';
import FloatingButton from './JobFormButton';
import JobListingCategory from './JobListingCategory';
import JobListingInnerSubCategory from './JobListingInnerSubCategory';
import ListAudition from './ListAudition';
import MyCompanies from './MyCompanies';
import PayUScreen from './PayUScreen';
import Postview from './Postview';
import RegisterCompany from './RegisterCompany';
import ScreenOne from './SOne';
import ScreenThree from './SThree';
import ScreenTwo from './STwo';
import SearchBar from './SearchBar';
import Subcategory from './Subcategory';
import SampleFeed from './sampleFeed';
import AuditionCart from './AuditionCart';
import ChooseCountry from './ChooseCountry';
import ListingConfirmation from './ListingConfirmation';
import ProjectDetailsForm from './ProjectDetailsForm';
import ViewCart from './ViewCart';
import AuditionCompanyProfile from './AuditionCompanyProfile';
import AuditionPostCard from './AuditionPostCard';
import CreateAccessCode from './CreateAccessCode';
import AuditionPayment from './AuditionPayment';
import AssignedUsers from './AssignedUsers';
import BillSummary from './BillSummary';

const Stack = createNativeStackNavigator();

export default function AuditionRoot() {
  return (
    <Stack.Navigator initialRouteName="SearchBars">
      <Stack.Screen
        name="CreateAccessCode"
        component={CreateAccessCode}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AssignedUsers"
        component={AssignedUsers}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="FloatingButton"
        component={FloatingButton}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="SearchBars" component={SearchBar} options={{ headerShown: false }} />
      <Stack.Screen name="Timeline" component={Timeline} options={{ headerShown: false }} />
      <Stack.Screen
        name="AccountsTeamScreen"
        component={AccountsTeamScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="ScreenOne" component={ScreenOne} options={{ headerShown: false }} />
      <Stack.Screen name="ScreenTwo" component={ScreenTwo} options={{ headerShown: false }} />
      <Stack.Screen name="ScreenThree" component={ScreenThree} options={{ headerShown: false }} />
      <Stack.Screen name="Postview" component={Postview} options={{ headerShown: false }} />
      <Stack.Screen name="SampleFeed" component={SampleFeed} options={{ headerShown: false }} />
      <Stack.Screen
        name="AudditionPostView"
        component={AudditionPostView}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Applypage" component={Applypage} options={{ headerShown: false }} />
      <Stack.Screen name="PayUScreen" component={PayUScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Subcategory" component={Subcategory} options={{ headerShown: false }} />
      <Stack.Screen name="ListAudition" component={ListAudition} options={{ headerShown: false }} />
      <Stack.Screen name="MyCompanies" component={MyCompanies} options={{ headerShown: false }} />
      <Stack.Screen
        name="RegisterCompany"
        component={RegisterCompany}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CompanyRegisterForm"
        component={CompanyRegisterFormOne}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CompanyRegisterFormTwo"
        component={CompanyRegisterFormTwo}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ConfirmationScreen"
        component={ConfirmationScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateAudition"
        component={CreateAudition}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="JobListingCategory"
        component={JobListingCategory}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="JobListingInnerSubCategory"
        component={JobListingInnerSubCategory}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="AuditionCart" component={AuditionCart} options={{ headerShown: false }} />
      <Stack.Screen name="ViewCart" component={ViewCart} options={{ headerShown: false }} />
      <Stack.Screen
        name="ChooseCountry"
        component={ChooseCountry}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ListingConfirmation"
        component={ListingConfirmation}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProjectDetailsForm"
        component={ProjectDetailsForm}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AuditionCompanyProfile"
        component={AuditionCompanyProfile}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AuditionPostCard"
        component={AuditionPostCard}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AuditionPayment"
        component={AuditionPayment}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="BillSummary" component={BillSummary} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
