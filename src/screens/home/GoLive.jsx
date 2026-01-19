import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import privateAPI from '../../api/privateAPI';
import { ThemeContext } from '../../theme/ThemeProvider';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function GoLive() {
  const navigation = useNavigation();
  const [openLiveUser, setOpenLiveUser] = useState(false);
  const [liveUsers, setLiveUsers] = useState([]);
  const { backgroundColor, color } = useContext(ThemeContext);
  console.log('Go Lve');
  useEffect(() => {
    const fetchLiveUsers = async () => {
      try {
        const res = await privateAPI.post('/live/getLiveDetails');
        console.log('Live Users Fetching...');
        setLiveUsers(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    if (openLiveUser) {
      fetchLiveUsers();
    }
  }, [openLiveUser]);

  return (
    <SafeAreaProvider style={[styles.main, { backgroundColor }]}>
      <TouchableOpacity onPress={() => navigation.navigate('GoLiveHost')}>
        <Text style={styles.liveBtn}>Host Live</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setOpenLiveUser(true)}>
        <Text style={styles.liveBtn}>Join Live</Text>
      </TouchableOpacity>

      <Modal animationType="slide" transparent={false} visible={openLiveUser}>
        <View style={[styles.modalContainer, { backgroundColor }]}>
          <View style={styles.liveUserHeader}>
            <Text style={[styles.header, { color }]}>Live Users</Text>
            <TouchableOpacity onPress={() => setOpenLiveUser(false)}>
              <Text style={styles.closeBtn}>Close</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={liveUsers}
            contentContainerStyle={styles.FlatList}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => navigation.navigate('GoLiveAudience', { item })}>
                <Text style={styles.username}>{item?.username || ''}</Text>
              </TouchableOpacity>
            )}
            keyExtractor={(_item, index) => index.toString()}
          />
        </View>
      </Modal>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  FlatList:
    { padding: 10 },
  main: { flex: 1, alignItems: 'center', height: '100%' },
  liveUserHeader: {
    padding: 10,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  header: {
    fontSize: 18,
    color: '#333',
  },
  closeBtn: {
    backgroundColor: '#333',
    color: '#fff',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  username: {
    backgroundColor: 'lightgray',
    color: '#333',
    marginTop: 5,
    padding: 15,
  },
  liveBtn: {
    backgroundColor: '#3e56c4',
    marginTop: 20,
    width: 100,
    color: '#fff',
    textAlign: 'center',
    paddingVertical: 20,
    borderRadius: 10,
    fontWeight: 'bold',
    fontSize: 18,
  },
});
