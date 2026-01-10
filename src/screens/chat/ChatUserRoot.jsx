import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { View } from 'react-native';
import privateAPI from '../../api/privateAPI';
import globals from '../../styles/globalStyles';
import { ThemeContext } from '../../theme/ThemeProvider';
import Chatprofiles from '../chat/Profile';

export default function ChatuserRoot() {
  const navigation = useNavigation();

  const { backgroundColor } = useContext(ThemeContext);
  const [items, setItems] = useState([]);
  // console.log("userdata",items)
  const search = '';

  const fetchUsers = useCallback(async () => {
    try {
      const res = await privateAPI.get('/chat/getAllUser');
      setItems(res?.data);
      console.log(res?.data);
    } catch (error) {
      console.log('Error getAllUser', JSON.stringify(error));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchUsers);
    return unsubscribe;
  }, [navigation, fetchUsers]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchUsers);
    return unsubscribe;
  }, [navigation, fetchUsers]);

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
  }, [search, fetchUsers]);

  return (
    <>
      <View style={[globals.flex_1, { backgroundColor }]}>
        {/* <Chatheadder search={search} setSearch={setSearch} items={items} /> */}
        <Chatprofiles items={items} setItems={setItems} search={search} />
      </View >
    </>
  );
}
