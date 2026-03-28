import Feather from '@react-native-vector-icons/feather';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { SkeletonList } from '../../components/SkeletonLoader';
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { AuditionServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';

const AuditionCompanyDetail = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState("");
  const theme = useContext(ThemeContext)

  const filteredData = data.filter(item =>
    item.companyName?.toLowerCase().includes(searchText.toLowerCase())
  );

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const res = await AuditionServices.auditionLogin();
      console.log("API Response:", res);

      const companyList = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.data)
          ? res.data.data
          : [];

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


  const deleteHandler = async (id) => {
    Alert.alert(
      "Delete Company",
      "Are you sure you want to delete this company?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await AuditionServices.deleteCompany(id);
              console.log(id, "==============")
              setData(prev => prev.filter(item => item.id !== id));
            } catch (error) {
              console.error("Error deleting company:", error);
            }
          },
        },
      ]
    );
  };



  const companyDetails = (id) => {
    const company = data.find(item => item.id === id);
    const status = company?.verificationStatus?.toUpperCase();

    if (status === 'PENDING') {
      Toast.show({
        type: 'info',
        text1: 'Verification Pending',
        text2: 'This company is not yet verified.',
        position: 'bottom',
        visibilityTime: 3000,
      });
      return; // prevent navigation
    }

    navigation.navigate("AuditionStatus", { id });
  };
  const renderVerificationStatus = (status) => {
    switch (status?.toUpperCase()) {
      case 'SUCCESS':
      case 'VERIFIED':
      case 'APPROVED':
        return <Feather name="check-circle" size={18} color="#22c55e" />;
      case 'PENDING':
        return <Feather name="clock" size={18} color="#f59e0b" />;
      case 'REJECTED':
      case 'FAILED':
        return <Feather name="x-circle" size={18} color="#ef4444" />;
      default:
        return <Feather name="help-circle" size={18} color="#9ca3af" />;
    }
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
            <Text style={styles.userName}>{item.companyName || "Unknown Company"}</Text>

            {/* ✅ Status icon with label */}
            <View style={styles.statusRow}>
              {renderVerificationStatus(item.verificationStatus)}
              <Text style={styles.statusText}>{item.verificationStatus}</Text>
            </View>

          </View>
        </View>

        <Pressable onPress={() => deleteHandler(item.id)}>
          <Feather name='trash' size={25} color="red" />
        </Pressable>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
        <View style={[styles.searchContainer, { backgroundColor: theme.backgroundColorSecondary }]}>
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
        <SkeletonList />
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  statusText: {
    fontSize: 13,
    color: '#666',
    textTransform: 'capitalize',
  },

});

export default AuditionCompanyDetail;