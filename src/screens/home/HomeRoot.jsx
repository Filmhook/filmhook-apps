import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileRoot from '.../screens/profile/ProfileMain/ProfileRoot';
import Posts from './Posts';

import ImageViewScreen from '../../reuse_component/ImageViewScreen';
import BuyRental from '../BuyRental';
import ProjectByUserHomePage from '../ProjectByUserHomePage';
import UserProfile from '../UserProfile';
import UserProfileCoverPic from '../UserProfilecoverpic';
import UserProfilefullview from '../UserProfilefullview';
import Actionbutton from './homepage_functions/Actionbutton';
import DemoPromote from './homepage_functions/DemoPromote';
import GoLive from './homepage_functions/GoLive';
import GoLiveAudience from './homepage_functions/GoLiveAudience';
import GoLiveHost from './homepage_functions/GoLiveHost';
import LinkPost from './homepage_functions/LinkPost';
import PaymentHome from './homepage_functions/PaymentHome';
import PayUScreen from './homepage_functions/PayUScreen';

import Postcontainer from './homepage_functions/Postcontainer';
import Postinputnew from './homepage_functions/postinputnew';
import PromatePhoto from './homepage_functions/PromatePhoto';
import Promote from './homepage_functions/Promote';
import PromoteEdit from './homepage_functions/PromoteEdit';
import Selectyourgoal from './homepage_functions/Selectyourgoal';
import SocialMediaOptions from './homepage_functions/SocialMediaOptions';
import Status from './homepage_functions/Status';
import TagPeople from './homepage_functions/Tagpeople';
import Postfeedcontainor from './postfeedcontainor';
import PromoteAgreement from './homepage_functions/PromoteAgreement';
import PromoteObjective from './homepage_functions/PromoteObjective';
import WatchLater from './homepage_functions/WatchLater';
import CreateLinkPost from './homepage_functions/CreatelinkPost';

export default function HomeRoot() {
  const Stack = createNativeStackNavigator();

  return (
    <>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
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
        <Stack.Screen component={UserProfile} name="UserProfile" />
        <Stack.Screen component={Postinputnew} name="postinputnew" />
        <Stack.Screen component={Postcontainer} name="Postcontainer" />
        <Stack.Screen component={ImageViewScreen} name="ImageViewScreen" />
        <Stack.Screen name="Status" component={Status} />
        <Stack.Screen component={BuyRental} name="BuyRental" />
        <Stack.Screen component={UserProfilefullview} name="UserProfilefullview" />
        <Stack.Screen component={UserProfileCoverPic} name="UserProfilecoverpic" />
        <Stack.Screen component={ProjectByUserHomePage} name="ProjectByUserHomePage" />
        <Stack.Screen component={TagPeople} name="Tagpeople" />
        <Stack.Screen component={Selectyourgoal} name="Selectyourgoal" />
        <Stack.Screen component={Actionbutton} name="Actionbutton" />
        <Stack.Screen component={SocialMediaOptions} name="SocialMediaOptions" />
        <Stack.Screen component={DemoPromote} name="DemoPromote" />
        <Stack.Screen component={PromatePhoto} name="PromatePhoto" />
        <Stack.Screen
          name="PaymentHome"
          component={PaymentHome}
          options={{ title: 'PayU Integration' }}
        />
        <Stack.Screen
          name="PayUScreen"
          component={PayUScreen}
          options={{ title: 'PayU Payment' }}
        />
        <Stack.Screen name="PromoteAgreement" component={PromoteAgreement} />
        <Stack.Screen name="PromoteObjective" component={PromoteObjective} />
        <Stack.Screen name="CreateLinkPost" component={CreateLinkPost} />
      </Stack.Navigator>
    </>
  );
}
