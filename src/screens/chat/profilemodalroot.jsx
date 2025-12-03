import { View, Text } from 'react-native';
import React from 'react';
import Profilephoto from '../settings/ProfilePhoto';
import Thememode from '../../theme/ThemeMode'
import Activestatus from '../../screens/chat/ActiveStatus'
import Blockedchats from '../../screens/chat/BlockedChats'
import Neartome from '../../screens/settings/NearToMe'

export default function ProfileModalRoot() {
  return (
    <>
      <View>
        <Profilephoto />
        <Thememode />
        <Activestatus />
        <Blockedchats />
        <Neartome />
      </View>
    </>
  );
}
