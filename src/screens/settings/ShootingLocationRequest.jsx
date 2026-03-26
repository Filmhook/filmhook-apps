import Feather from "@react-native-vector-icons/feather";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useContext, useEffect, useState, } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  ToastAndroid,
} from "react-native";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "../../components/themed";
import { Images } from "../../constants/assetsImports";
import { WalletService } from "../../hooks/services";
import { ThemeContext } from "../../theme/ThemeProvider";
import { getUserId } from "../../utils/utils";
const ListEmpty = ({ loading }) => {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2EA6E6" />
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <Text style={styles.noDataText}>No Data Found</Text>
    </View>
  );
};
export default function BookingRequestScreen() {
  const [activeTab, setActiveTab] = useState("request");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
    const theme = useContext(ThemeContext);
  useEffect(() => {
    const status = getStatusFromTab(activeTab);
    getBookings(status);
  }, [activeTab]);
  const getStatusFromTab = (tab) => {
    switch (tab) {
      case "request":
        return "PENDING";
      case "accepted":
        return "ACTIVE";
      case "cancelled":
        return "CANCELLED";
      case "completed":
        return "COMPLETED";
      case "ongoing":
        return "IN_PROGRESS";
      default:
        return "PENDING";
    }
  };
  const getBookings = async (status) => {
    try {
      setLoading(true);

      const userId = await getUserId();

      const res = await WalletService.getBookingsByOwner(status, userId);

      if (res.data.status === 1) {
        setBookings(res.data.data || []);
      }

    } catch (error) {
      console.log("API ERROR", error);
    } finally {
      setLoading(false);
    }
  };
  const confirmBookingAction = (bookingId, status) => {
    const message =
      status === "REJECTED"
        ? "Do you want to decline this booking?"
        : "Do you want to accept this booking?";

    Alert.alert("Confirm", message, [
      { text: "Cancel", style: "cancel" },
      { text: "Yes", onPress: () => handleBookingAction(bookingId, status) }
    ]);
  };
  const handleBookingAction = async (bookingId, status) => {
    try {
      const ownerId = await getUserId();
      setLoading(true);
      console.log("bookingId:", bookingId);
      console.log("ownerId:", ownerId);
      console.log("status:", status);

      const res = await WalletService.updateBookingStatus(
        bookingId,
        ownerId,
        status
      );

      if (res?.data?.status === 1) {

        ToastAndroid.show(
          status === "APPROVED"
            ? "Booking approved successfully"
            : "Booking rejected successfully",
          ToastAndroid.SHORT
        );

        const currentStatus = getStatusFromTab(activeTab);
        getBookings(currentStatus);

      } else {

        ToastAndroid.show(
          res?.data?.message
            ? res.data.message
            : "Booking cannot be updated",
          ToastAndroid.LONG
        );

      }

    } catch (error) {
      console.log("Update booking error:", error);

      ToastAndroid.show(
        error.response?.data?.message || "Failed to update booking",
        ToastAndroid.LONG
      );

    } finally {
      setLoading(false);
    }
  };
  const renderItem = ({ item }) => {
    const startDate = item.bookingDates?.[0];
    const endDate = item.bookingDates?.[item.bookingDates.length - 1];
    const days = item.bookingDates?.length;
    return (
      <View style={styles.card}>

        <View style={styles.imageContainer}>
          <Image
            source={{
              uri:
                item.imageUrls?.[0]?.thumbnailPath ||
                item.imageUrls?.[0]?.filePath
            }}
            style={styles.image}
          />
          {activeTab === "cancelled" && (item.bookingStatus === "cancelled" || item.status === "cancelled") && (
            <View style={styles.cancelBadge}>
              <Text style={styles.cancelBadgeText}>Cancelled</Text>
            </View>
          )}
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{item.propertyName}</Text>

          <Text style={styles.name}>{item.clientName}</Text>

          {/* Customer ID */}
          <Text style={styles.customer}>
            Customer ID:{item.bookingCode}
          </Text>
          {/* <Text style={styles.customer}>
            propertyCode:{item.propertyCode}
          </Text> */}
          <Text style={styles.date}> {startDate} - {endDate} ({days} days)</Text>
          <View style={styles.timeRow}>
            <Feather name="clock" size={14} color={theme.color} style={styles.timeIcon} />
            <Text style={styles.hours}> {item.slotType} ({item.slotTimings})</Text>
          </View>

          {/* Booking Request Tab */}
          {activeTab === "request" && item.status !== "cancelled" && (
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.declineBtn}
                onPress={() => confirmBookingAction(item.bookingId, "REJECTED")}
              >
                <Text style={styles.btnText}>Decline</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.earnBtn}
                onPress={() => confirmBookingAction(item.bookingId, "APPROVED")}
              >
                <Text style={styles.btnText}>Earn</Text>
              </TouchableOpacity>
            </View>
          )}
          {/* Completed Tab */}
          {activeTab === "completed" && (
            <View style={{ marginTop: 6 }}>

              <Text style={styles.completedText}>Completed</Text>

              {item.walletStatus === "processing" && (
                <Text style={styles.processingText}>
                  ⏳ Payment Processing
                </Text>
              )}

              {item.walletStatus === "credited" && (
                <Text style={styles.walletText}>
                  💰 Credited to Wallet
                </Text>
              )}

            </View>
          )}
          {/* Ongoing Status */}
          {activeTab === "ongoing" && (
            <View style={styles.ongoingRow}>
              <Text style={styles.ongoingText}>Ongoing..</Text>
            </View>
          )}
          {/* Cancelled Tab Status */}
          {activeTab === "cancelled" && (item.status === "cancelled" || item.bookingStatus === "cancelled") && (
            <View style={{ marginTop: 6 }}>

              {/* Payment Paid */}
              {(item.paymentStatus === "paid" || item.status === "paid") && (
                <Text style={{ color: "#2e7d32", fontWeight: "bold" }}>
                  ✓ PAYMENT PAID
                </Text>
              )}

              {/* Payment Incomplete */}
              {(item.paymentStatus === "incomplete" || item.status === "incomplete") && (
                <Text style={{ color: "#d32f2f", fontWeight: "bold" }}>
                  ✕ PAYMENT INCOMPLETE
                </Text>
              )}

              {/* Cancelled Message */}
              <View style={styles.cancelBox}>
                <Text style={styles.cancelText}>Cancelled by client</Text>
              </View>

            </View>
          )}
          {/* Booking Accepted Tab */}
          {activeTab === "accepted" && (item.paymentStatus === "paid" || item.status === "paid") && (
            <View style={{ marginTop: 6 }}>
              <Text style={{ color: "#2e7d32", fontWeight: "bold" }}>
                ✓ PAYMENT PAID
              </Text>
            </View>
          )}

          {activeTab === "accepted" && (item.paymentStatus === "incomplete" || item.status === "incomplete") && (
            <View style={{ marginTop: 6 }}>
              <Text style={{ color: "#d32f2f", fontWeight: "bold" }}>
                ✕ PAYMENT INCOMPLETE
              </Text>
            </View>
          )}
        </View>

        <View style={styles.earnBox}>
          {(activeTab === "ongoing" || activeTab === "completed") && (
            <Text style={styles.paidText}>✓ PAID</Text>
          )}
          <Text style={styles.earnLabel}>Earn INR</Text>
          <Text style={styles.earnAmount}>{item.netAmount}</Text>
        </View>
      </View>
    );
  };
  const formatBookingDates = (dates) => {
    if (!dates || dates.length === 0) return "";

    const start = dates[0];
    const end = dates[dates.length - 1];
    const days = dates.length;

    const startDate = new Date(start).toDateString();
    const endDate = new Date(end).toDateString();

    return `${startDate} - ${endDate} (${days} days)`;
  };
  return (
    <View style={styles.container}>

      <FlatList
        data={bookings}
        renderItem={renderItem}
        keyExtractor={(item) => item.bookingId.toString()}
        refreshing={loading}
        onRefresh={() => {
          const status = getStatusFromTab(activeTab);
          getBookings(status);
        }}
        ListEmptyComponent={<ListEmpty loading={loading} />}
        ListHeaderComponent={
          <>
            <View style={styles.logoRow}>
              <Image source={Images.filmhook} style={styles.logo} />
              <Text style={styles.logoSub}>Industry User</Text>
            </View>

            <View style={styles.searchContainer}>
              <View style={[styles.searchRow,{ backgroundColor: theme.backgroundColorSecondary }]}>
                <TextInput placeholder="Search" style={styles.searchInput} />
                <Feather name="search" size={20} color="#777" />
              </View>

              <TouchableOpacity style={[styles.filterBox,{ backgroundColor: theme.backgroundColorSecondary }]}>
                <Ionicons name="filter-outline" size={24} color="#2EA6E6" />
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>

              <TouchableOpacity
                style={activeTab === "request" ? styles.activeTab : styles.tab}
                onPress={() => setActiveTab("request")}
              >
                <Text style={activeTab === "request" ? styles.activeTabText : styles.tabText}>
                  Booking Request
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={activeTab === "accepted" ? styles.activeTab : styles.tab}
                onPress={() => setActiveTab("accepted")}
              >
                <Text style={activeTab === "accepted" ? styles.activeTabText : styles.tabText}>
                  Booking Accepted
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={activeTab === "ongoing" ? styles.activeTab : styles.tab}
                onPress={() => setActiveTab("ongoing")}
              >
                <Text style={activeTab === "ongoing" ? styles.activeTabText : styles.tabText}>
                  Ongoing
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={activeTab === "cancelled" ? styles.activeTab : styles.tab}
                onPress={() => setActiveTab("cancelled")}
              >
                <Text style={activeTab === "cancelled" ? styles.activeTabText : styles.tabText}>
                  Cancelled
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={activeTab === "completed" ? styles.activeTab : styles.tab}
                onPress={() => setActiveTab("completed")}
              >
                <Text style={activeTab === "completed" ? styles.activeTabText : styles.tabText}>
                  Completed
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 10
  },
  logoRow: {
    alignItems: "flex-start",
  },
  logo: {
    width: 170,
    height: 80,
    resizeMode: "contain"
  },
  logoSub: {
    fontSize: 12,
    color: "#0483ea",
    paddingLeft: 82,
    bottom:20
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10
  },
  searchRow: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 10,
    paddingHorizontal: 10,
    alignItems: "center",
    height: 45
  },
  searchInput: {
    flex: 1,
    height: 40,
    marginRight: 8
  },
  filterBox: {
    marginLeft: 10,
    padding: 10,
    borderRadius: 10
  },
  tabs: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    marginBottom: 5
  },
  tabText: {
    fontSize: 13,
    color: "#333"
  },

  activeTabText: {
    fontSize: 13,
    color: "#fff"
  },
  tab: {
    marginRight: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#ddd",
    borderRadius: 6,
    fontSize: 13
  },
  activeTab: {
    marginRight: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#555",
    color: "#fff",
    borderRadius: 6,
    fontSize: 13
  },
  card: {
    flexDirection: "row",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    elevation: 2
  },
  imageContainer: {
    position: "relative"
  },

  cancelBadge: {
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: "#f57c00",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderTopLeftRadius: 5,
    borderBottomRightRadius: 5
  },

  cancelBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold"
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: 5,
    marginRight: 10
  },

  title: {
    fontWeight: "bold",
    fontSize: 14
  },

  name: {
    fontSize: 13,
  },

  customer: {
    fontSize: 12,
  },

  date: {
    fontSize: 12,
    marginTop: 3
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2
  },

  timeIcon: {
    marginRight: 4
  },

  hours: {
    fontSize: 12,
  },
  ongoingRow: {
    marginTop: 5
  },

  ongoingText: {
    color: "#f57c00",
    fontWeight: "bold"
  },

  paidText: {
    color: "#2e7d32",
    fontWeight: "bold",
    marginBottom: 5
  },
  earnBox: {
    alignItems: "flex-end"
  },

  earnLabel: {
    fontSize: 11
  },

  earnAmount: {
    fontWeight: "bold"
  },

  buttonRow: {
    flexDirection: "row",
    marginTop: 6
  },

  declineBtn: {
    backgroundColor: "#ff4d4d",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 5,
    marginRight: 8
  },

  earnBtn: {
    backgroundColor: "#2196f3",
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 5
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold"
  },

  cancelBox: {
    backgroundColor: "#ddd",
    padding: 6,
    borderRadius: 5,
    marginTop: 5
  },

  cancelText: {
    textAlign: "center",
    color: "#555"
  },
  completedText: {
    color: "#2e7d32",
    fontWeight: "bold",
    marginTop: 4
  },

  processingText: {
    color: "#f57c00",
    fontWeight: "bold",
    marginTop: 2
  },

  walletText: {
    color: "#1976d2",
    fontWeight: "bold",
    marginTop: 2
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50
  },
  noDataText: {
    fontSize: 16,
    color: "#777",
    fontWeight: "500"
  }

});