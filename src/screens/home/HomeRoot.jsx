import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BuyRental from '../../legacy/Screens/BuyRental';
import PayUScreen from '../marketplace/PaymentScreen';
import ProfileRoot from '../profile/ProfileRoot';
import ImageViewScreen from './../../components/shared/ImageViewScreen';
import ProjectByUserHomePage from './../../legacy/Screens/ProjectByUserHomePage';
import DemoPromote from './../../screens/home/DemoPromote';
import ActionButton from './Actionbutton';
import CreateLinkPost from './CreatelinkPost';
import GoLive from './GoLive';
import GoLiveAudience from './GoLiveAudience';
import GoLiveHost from './GoLiveHost';
import HomePost from './HomePost';
import LinkPost from './LinkPost';
import PaymentHome from './PaymentHome';
import Postfeedcontainor from './postfeedcontainor';
import Postinputnew from './postinputnew';
import Posts from './Posts';
import PromatePhoto from './PromatePhoto';
import Promote from './Promote';
import PromoteAgreement from './PromoteAgreement';
import PromoteEdit from './PromoteEdit';
import PromoteObjective from './PromoteObjective';
import Selectyourgoal from './Selectyourgoal';
import SocialMediaOptions from './SocialMediaOptions';
import Status from './Status';
import TagPeople from './Tagpeople';
import WatchLater from './WatchLater';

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
        <Stack.Screen component={Postinputnew} name="postinputnew" />
        {/* <Stack.Screen component={Postcontainer} name="Postcontainer" /> */}
        <Stack.Screen component={HomePost} name="HomePost" />
        <Stack.Screen component={ImageViewScreen} name="ImageViewScreen" />
        <Stack.Screen name="Status" component={Status} />
        <Stack.Screen component={BuyRental} name="BuyRental" />
        <Stack.Screen component={ProjectByUserHomePage} name="ProjectByUserHomePage" />
        <Stack.Screen component={TagPeople} name="Tagpeople" />
        <Stack.Screen component={Selectyourgoal} name="Selectyourgoal" />
        <Stack.Screen component={ActionButton} name="Actionbutton" />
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
