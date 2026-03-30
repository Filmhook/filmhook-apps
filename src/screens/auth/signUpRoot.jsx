import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Tabbar from '../../navigation/tabbar.jsx';
import ProfileRoot from '../profile/ProfileRoot';
import ChangePasswordScreen from '../settings/ChangePasswordScreen';
import General_Ack from './AcknowledgrmentGeneral';
import SignUpOne from './CreateAccount';
import Forgetpass from './ForgotPassword';
import ForgotPasswordsecondpage from './ForgotPasswordsecondpage';
import SignUpCountry from './G_S_Country';
import SignUpFour from './IndustryVerification';
import Login from './Login';
import Logout from './Logout';
import Otp from './otp';
import Otp_GS from './otp_gs';
import ProfilePicture from './ProfilePicture';
import ProfilePictureIndustryUser from './ProfilePictureIU';
import SignUpThree from './RegisterProfilePic';
import ReportMailSignIn from './ReportMailSignIn';
import RetakePage from './RetakePage';
import SignOut_Login from './signout_login';
import SignUpTwo from './SignUp_Credentials';
import SignUp_Login from './signup_login';
import Subscription from './Subscription';
import Terms_Conditions_Industry from './Term_Condition_Industry';
import Terms_Conditions from './TermsAndConditions';
import VideoVerificationPage from './VideoVerification';
import Forgotpasswordscreen from "./Forgotpasswordscreen"
import VerifyIdentity from './VerifyIdentity.jsx'

const Stack = createNativeStackNavigator();

export default function SignUpRoot() {
  return (
    <Stack.Navigator initialRouteName={'Login'}>
      <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
      <Stack.Screen component={Tabbar} name="Tabbar" options={{ headerShown: false }} />
      <Stack.Screen component={SignUpOne} name="SignUpOne" options={{ headerShown: false }} />
      <Stack.Screen component={SignUpTwo} name="SignUpTwo" options={{ headerShown: false }} />
      <Stack.Screen component={SignUpThree} name="SignUpThree" options={{ headerShown: false }} />
      <Stack.Screen component={SignUpFour} name="SignUpFour" options={{ headerShown: false }} />
      <Stack.Screen component={RetakePage} name="RetakePage" options={{ headerShown: false }} />
      <Stack.Screen component={VideoVerificationPage} name="VideoVerificationPage" options={{ headerShown: false }} />
      <Stack.Screen component={Subscription} name="Subscription" options={{ headerShown: false }} />
      <Stack.Screen component={VerifyIdentity} name="VerifyIdentity" options={{ headerShown: false }} />

      <Stack.Screen
        component={Terms_Conditions}
        name="Terms&Conditions"
        options={{ headerShown: false }}
      />
      <Stack.Screen component={ProfileRoot} name="ProfileRoot" options={{ headerShown: false }} />
      <Stack.Screen name="SignUpLogin" component={SignUp_Login} options={{ headerShown: false }} />
      <Stack.Screen
        name="SignOutLogin"
        component={SignOut_Login}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Otp" component={Otp} options={{ headerShown: false }} />
      <Stack.Screen name="Otp_GS" component={Otp_GS} options={{ headerShown: false }} />

      <Stack.Screen name="Forgetpass" component={Forgetpass} options={{ headerShown: false }} />
      <Stack.Screen
        name="ForgotPasswordsecondpage"
        component={ForgotPasswordsecondpage}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="changePassword"
        component={ChangePasswordScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen name="GeneralAck" component={General_Ack} options={{ headerShown: false }} />

      <Stack.Screen
        name="Terms_Conditions_Industry"
        component={Terms_Conditions_Industry}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="SignUpCountry"
        component={SignUpCountry}
        options={{ headerShown: false }}
      />

      <Stack.Screen component={Logout} name="Logout" options={{ headerShown: false }} />
      <Stack.Screen
        component={ProfilePicture}
        name="ProfilePicture"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        component={ProfilePictureIndustryUser}
        name="ProfilePictureIndustryUser"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        component={ReportMailSignIn}
        name=" ReportMailSignIn"
        options={{ headerShown: false }}
      />
      <Stack.Screen component={Forgotpasswordscreen} name='Forgotpasswordscreen' options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
