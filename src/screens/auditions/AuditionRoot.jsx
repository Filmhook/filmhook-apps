import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AssignedUsers from './AssignedUsers';
import AudditionPostView from './AudditionPostView';
import AuditionCart from './AuditionCart';
import AuditionCompanyProfile from './AuditionCompanyProfile';
import AuditionPayment from './AuditionPayment';
import AuditionPostCard from './AuditionPostCard';
import BillSummary from './BillSummary';
import ChooseCountry from './ChooseCountry';
import CompanyRegisterFormOne from './CompanyRegisterFormOne';
import CompanyRegisterFormTwo from './CompanyRegisterFormTwo';
import ConfirmationScreen from './ConfirmationScreen';
import CreateAccessCode from './CreateAccessCode';
import CreateAudition from './CreateAudition';
import ListAudition from './ListAudition';
import ListingConfirmation from './ListingConfirmation';
import MyCompanies from './MyCompanies';
import PayUScreen from './PayUScreen';
import Postview from './Postview';
import ProjectDetailsForm from './ProjectDetailsForm';
import RegisterCompany from './RegisterCompany';
import SearchBar from './SearchBar';
import Subcategory from './Subcategory';
import ViewCart from './ViewCart';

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
      <Stack.Screen name="SearchBars" component={SearchBar} options={{ headerShown: false }} />
      <Stack.Screen name="Postview" component={Postview} options={{ headerShown: false }} />

      <Stack.Screen
        name="AudditionPostView"
        component={AudditionPostView}
        options={{ headerShown: false }}
      />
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
