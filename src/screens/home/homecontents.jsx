import { ScrollView, View } from 'react-native';

import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Postfeedcontainor from './postfeedcontainor';
import StatusPost from './statusPost';
import Stories from './Stories';

export default function Homecontents() {
  return (
    <>
      <ScrollView style={{ flex: 1 }}>
        {/* <View>
          <StatusPost />
          <View style={{
            borderBottomWidth: responsiveWidth(2),
            borderBottomColor: '#9d9d9e',
            bottom: responsiveHeight(0.)
          }} />
          <Stories />
          <View style={{
            borderBottomWidth: responsiveWidth(2),
            borderBottomColor: '#9d9d9e',
          }} />
          <Postfeedcontainor />
        </View> */}
      </ScrollView>
    </>
  );
}
