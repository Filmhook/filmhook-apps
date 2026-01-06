import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SkeletonList } from '../../../src/components/SkeletonLoader';
import { AuditionServices } from '../../../src/hooks/services';

const AuditionCompanyDetail = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const res = await AuditionServices.companyDetails();
      if (res && res.length > 0) {
        setData(res);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const companyDetails = id => {
    navigation.navigate('AuditionStatus', { id });
  };

  const renderUserItem = ({ item }) => {
    return (
      <TouchableOpacity style={styles.userItem} onPress={() => companyDetails(item.id)}>
        <View style={styles.userInfo}>
          {item.logoFilesOutput?.[0]?.filePath ? (
            <Image source={{ uri: item.logoFilesOutput[0].filePath }} style={styles.avatar} />
          ) : (
            <View style={styles.defaultAvatar}>
              <MaterialDesignIcons name="person" size={24} color="#666" />
            </View>
          )}

          <View style={styles.userDetails}>
            <Text style={styles.userName}>{item.companyName}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSkeleton = () => {
    return <SkeletonList count={10} />;
  };

  return (
    <View style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <TextInput style={styles.searchInput} placeholder="Search" placeholderTextColor="#999" />
          <MaterialDesignIcons name="search" size={20} color="#666" style={styles.searchIcon} />
        </View>
      </View>

      {/* Title */}
      <Text style={styles.title}>List of Company Details :-</Text>

      {/* Loader, No Data, or List */}
      {loading ? (
        renderSkeleton()
      ) : data.length === 0 ? (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataText}>No data found</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          renderItem={renderUserItem}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 45,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  searchIcon: {
    marginLeft: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  listContainer: {
    paddingBottom: 20,
  },
  userItem: {
    backgroundColor: '#e8e8e8',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 16,
  },
  defaultAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  noDataContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 50,
  },
  noDataText: {
    fontSize: 16,
    color: '#888',
  },
});

export default AuditionCompanyDetail;
