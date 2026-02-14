import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
} from 'react-native';
import { SkeletonList } from '../../components/SkeletonLoader';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { AuditionServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';

const AuditionCompanyDetail = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState("");
  const { color } = useContext(ThemeContext);

  const filteredData = data.filter(item =>
    item.companyName?.toLowerCase().includes(searchText.toLowerCase())
  );

  const fetchCompanies = async () => {
    try {
      setLoading(true);

      const res = await AuditionServices.auditionLogin();
      console.log("API Response:", res);

      const companyList = res?.data || [];

      setData(companyList);

    } catch (error) {
      console.error("Error fetching companies:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const companyDetails = (id) => {
    navigation.navigate("AuditionStatus", { id });
  };

  const renderUserItem = ({ item }) => {
    return (
      <TouchableOpacity style={styles.userItem} onPress={() => companyDetails(item.id)}>
        <View style={styles.userInfo}>
          {item.logoFilesOutput?.[0]?.filePath ? (
            <Image
              source={{ uri: item.logoFilesOutput[0].filePath }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.defaultAvatar}>
              <MaterialIcons name="person" size={24} color="#666" />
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
    return (
      <SkeletonList borderRadius={8}>
        {[1, 2, 3, 4, 5].map((_, index) => (
          <View
            key={index}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 12,
              padding: 16,
              borderRadius: 8,
              borderColor: 'white'
            }}
          >
            <View style={{ width: 50, height: 50, borderRadius: 25 }} />
            <View style={{ marginLeft: 16 }}>
              <View style={{ width: 120, height: 20, borderRadius: 4 }} />
              <View style={{ width: 80, height: 15, borderRadius: 4, marginTop: 6 }} />
            </View>
          </View>
        ))}
      </SkeletonList>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor="#999"
            value={searchText}
            onChangeText={setSearchText}
          />

          <MaterialIcons name="search" size={20} color="#666" style={styles.searchIcon} />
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
          data={filteredData}
          renderItem={renderUserItem}
          keyExtractor={(item) => item.id.toString()}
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
    marginBottom: 16,
  },
  listContainer: {
    paddingBottom: 20,
  },
  userItem: {
    borderRadius: 8,
    borderColor: 'white',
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