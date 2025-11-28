import React, { useContext, useEffect, useState } from 'react';
import { View } from 'react-native';
import Chatheadder from '../ChtaUsers/ChatHeader/ChatHeaderRoot';
import Chatprofiles from '../ChtaUsers/ChatProfiles/Profile';
import privateAPI from '../../../api/privateAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { ThemeContext } from '../../../theme/ThemeProvider';

export default function ChatuserRoot(props) {
  const navigation = useNavigation();
  const { backgroundColor, color } = useContext(ThemeContext);
  const [intiUsers, setIntiUsers] = useState([]);
  const [items, setItems] = useState([]);
  // console.log("userdata",items)
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await privateAPI.get('/chat/getAllUser');
      setItems(res?.data);
      console.log(res?.data);
    } catch (error) {
      console.log('Error getAllUser', JSON.stringify(error));
    }
  };

  useEffect(() => {
    const scrFocus = navigation.addListener('focus', () => {
      fetchUsers();
    });
    return () => scrFocus();
  }, []);

  useEffect(() => {
    async function getSearchUser() {
      const { data: searchedUsers } = await privateAPI.get(
        `/chat/getAllSearchByChat?searchKey=${search}`,
      );
      setItems(searchedUsers.data);
    }
    if (search?.toString()?.length !== 0) {
      getSearchUser();
    } else {
      fetchUsers();
    }
  }, [search]);

  return (
    <>
      <View style={{ flex: 1, backgroundColor }}>
        {/* <Chatheadder search={search} setSearch={setSearch} items={items} /> */}
        <Chatprofiles items={items} setItems={setItems} search={search} />
      </View>
    </>
  );
}
