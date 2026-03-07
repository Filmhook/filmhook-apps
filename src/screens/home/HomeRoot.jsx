import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PayUScreen from '../allSearch/shootingLocation/PaymentScreen';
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
// import Postcontainer from './PostContainer';
import CreatePromotePost from '../promote/CreatePromotePost';
import PromoteAgreement from '../promote/PromoteAgreement';
import PromoteBudgetPage from '../promote/PromoteBudgetPage';
import PromoteBusinessAddress from '../promote/PromoteBusinessAddress';
import PromoteChatLinkPage from '../promote/PromoteChatLinkPage';
import PromoteDetails from '../promote/PromoteDetails';
import PromoteObjective from '../promote/PromoteObjective';
import PromoteRecentPosts from '../promote/PromoteRecentPosts';
import Postfeedcontainor from './postfeedcontainor';
import Postinputnew from './postinputnew';
import PromatePhoto from './PromatePhoto';
import Selectyourgoal from './Selectyourgoal';
import SocialMediaOptions from './SocialMediaOptions';
import WatchLater from './WatchLater';
export default function HomeRoot() {
  const Stack = createNativeStackNavigator();

  return (
    <>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Homecontents" component={Postfeedcontainor} />
        <Stack.Screen name="profilepage" component={ProfileRoot} />
        <Stack.Screen name="GoLive" component={GoLive} />
        <Stack.Screen name="GoLiveHost" component={GoLiveHost} />
        <Stack.Screen name="GoLiveAudience" component={GoLiveAudience} />
        <Stack.Screen name="LinkPost" component={LinkPost} />
        <Stack.Screen name="WatchLater" component={WatchLater} />
        <Stack.Screen component={Postinputnew} name="postinputnew" />
        <Stack.Screen component={HomePost} name="HomePost" />
        <Stack.Screen component={ImageViewScreen} name="ImageViewScreen" />
        <Stack.Screen component={ProjectByUserHomePage} name="ProjectByUserHomePage" />
        <Stack.Screen component={Selectyourgoal} name="Selectyourgoal" />
        <Stack.Screen component={PromoteRecentPosts} name="PromoteRecentPosts" />
        <Stack.Screen component={ActionButton} name="Actionbutton" />
        <Stack.Screen component={SocialMediaOptions} name="SocialMediaOptions" />
        <Stack.Screen component={DemoPromote} name="DemoPromote" />
        <Stack.Screen component={PromatePhoto} name="PromatePhoto" />
        <Stack.Screen name="PaymentHome" component={PaymentHome} options={{ title: 'PayU Integration' }} />
        <Stack.Screen name="PayUScreen" component={PayUScreen} options={{ title: 'PayU Payment' }} />
        <Stack.Screen name="PromoteAgreement" component={PromoteAgreement} />
        <Stack.Screen name="PromoteObjective" component={PromoteObjective} />
        <Stack.Screen name="CreateLinkPost" component={CreateLinkPost} />
        <Stack.Screen name="CreatePromotePost" component={CreatePromotePost} />
        <Stack.Screen name="PromoteChatLinkPage" component={PromoteChatLinkPage} />
        <Stack.Screen name="PromoteBusinessAddress" component={PromoteBusinessAddress} />
        <Stack.Screen name="PromoteBudgetPage" component={PromoteBudgetPage} />
        <Stack.Screen name="PromoteDetails" component={PromoteDetails} />
        {/* <Stack.Screen name="PostHander" component={Postcontainer} /> */}
      </Stack.Navigator>
    </>
  );
}
