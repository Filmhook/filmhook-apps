// src/navigation/AuthNavigator.jsx
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CreatePassword from '../screens/auth/CreatePassword.jsx';
import Forgetpass from '../screens/auth/ForgotPassword.jsx';
import ForgotPasswordSecondPage from '../screens/auth/ForgotPasswordsecondpage.jsx';
import Forgotpasswordscreen from '../screens/auth/Forgotpasswordscreen.jsx';
import SignUpCountry from '../screens/auth/G_S_Country.jsx';
import LoadingScreen from '../screens/auth/LoadinScreen.jsx';
import Logout from '../screens/auth/Logout.jsx';
import Otp from '../screens/auth/otp.jsx';
import Otp_GS from '../screens/auth/otp_gs.jsx';
import ProfilePicture from '../screens/auth/ProfilePicture.jsx';
import ProfilePictureIndustryUser from '../screens/auth/ProfilePictureIU.jsx';
import SignUpThree from '../screens/auth/RegisterProfilePic.jsx';
import ReportMailSignIn from '../screens/auth/ReportMailSignIn.jsx';
import SignOut_Login from '../screens/auth/signout_login.jsx';
import SignUp_Login from '../screens/auth/signup_login.jsx';
import SignUpRoot from '../screens/auth/signUpRoot.jsx';
import Subscription from '../screens/auth/Subscription.jsx';
import Terms_Conditions_Industry from '../screens/auth/Term_Condition_Industry.jsx';
import Terms_Conditions from '../screens/auth/TermsAndConditions.jsx';
import VerifyIdentity from '../screens/auth/VerifyIdentity.jsx';
import General_Ack from '../screens/auth/AcknowledgrmentGeneral.jsx';
import Login from '../screens/auth/Login.jsx';
import ChangePasswordScreen from '../screens/settings/ChangePasswordScreen.jsx';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="LoadingScreen" component={LoadingScreen} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Forgotpasswordscreen" component={Forgotpasswordscreen} />
            <Stack.Screen name="VerifyIdentity" component={VerifyIdentity} />
            <Stack.Screen name="SignUpRoot" component={SignUpRoot} />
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
            <Stack.Screen name="ProfilePicture" component={ProfilePicture} />
            <Stack.Screen name="ProfilePictureIndustryUser" component={ProfilePictureIndustryUser} />
            <Stack.Screen name="ReportMailSignIn" component={ReportMailSignIn} />
            <Stack.Screen name="SignUpThree" component={SignUpThree} />
            <Stack.Screen name="Subscription" component={Subscription} />
            <Stack.Screen name="Terms&Conditions" component={Terms_Conditions} />
            <Stack.Screen name="CreatePassword" component={CreatePassword} />
            <Stack.Screen name="Logout" component={Logout} />
        </Stack.Navigator>
    );
}
