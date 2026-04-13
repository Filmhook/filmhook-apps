import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from "@react-native-vector-icons/ionicons";
import { useIsFocused, useNavigation, useRoute } from "@react-navigation/native";
import { useContext, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Modal,
    StyleSheet,
} from "react-native";
import privateAPI from "../../api/privateAPI";
import { Text, TextInput, TouchableOpacity, View } from '../../components/themed';
import { Images } from "../../constants/assetsImports";
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';
export default function ClientOrdersScreen() {
    const [orders, setOrders] = useState(null);
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);
    const [fhCode, setFhCode] = useState(null);
    const [cancelModal, setCancelModal] = useState(false);
    const [cancelReason, setCancelReason] = useState("");
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const route = useRoute();
    const fromBookingSummary = route.params?.fromBookingSummary;
    const navigation = useNavigation();
    const theme = useContext(ThemeContext);
    const [btnLoading, setBtnLoading] = useState(false);
    const [loadingId, setLoadingId] = useState(null);
    const isFocused = useIsFocused();
    // useEffect(() => {
    //     if (!fromBookingSummary) return;

    //     const unsubscribe = navigation.addListener("beforeRemove", (e) => {
    //         e.preventDefault();
    //         navigation.navigate("ScreenOne");
    //     });

    //     return unsubscribe;
    // }, [fromBookingSummary]);
    const getClientBookings = async (status) => {
        try {
            setLoading(true);
            setOrders(null);
            const userId = await getUserId();
            const res = await privateAPI.get(
                `/api/shooting-location/getClientBookings`,
                {
                    params: {
                        clientId: userId,
                        status: status,
                    },
                }
            );
            if (res?.data?.status === 1) {
                setOrders(res.data.data);
            }
        } catch (error) {
            console.log("Client bookings error:", error);
        } finally {
            setLoading(false);
        }
    };
    const getUserProfile = async () => {
        try {

            const userId = await getUserId();

            const res = await privateAPI.post(
                "/user/getUserId",
                {
                    userId: userId
                }
            );

            if (res?.data?.status === 1) {
                setProfile(res.data.data);
            }

        } catch (error) {
            console.log("Profile API error:", error);
        }
    };
    const cancelBooking = async () => {
        try {
            setBtnLoading(true); // ✅ START

            const clientId = await getUserId();

            const res = await privateAPI.put(
                "/api/shooting-location/cancelBooking",
                null,
                {
                    params: {
                        bookingId: selectedBookingId,
                        reason: cancelReason,
                        clientId: clientId
                    }
                }
            );

            if (res?.data?.status === 1) {
                alert(res.data.message);
                setCancelModal(false);
                setCancelReason("");
                getClientBookings(getStatusFromTab());
            }

        } catch (error) {
            console.log("Cancel booking error:", error);
        } finally {
            setBtnLoading(false); // ✅ END
        }
    };
    const getFhCode = async () => {
        try {
            const code = await AsyncStorage.getItem("FhCode");

            if (code) {
                setFhCode(code);
            }

        } catch (error) {
            console.log("Error getting FhCode:", error);
        }
    };
    useEffect(() => {
        // getClientBookings("APPROVED");
        getUserProfile();
        getFhCode();
    }, []);

    const [activeTab, setActiveTab] = useState(
        route.params?.activeTab || "pay"
    );
    const formatDate = (date) => {
        if (!date) return "";

        const d = new Date(date);
        return d.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };
    const calculateSlotHours = (slot) => {
        if (!slot) return 0;

        const [start, end] = slot.split(" - ");

        const convertTo24 = (time) => {
            let [hour, modifier] = time.split(" ");
            hour = parseInt(hour);

            if (modifier === "PM" && hour !== 12) hour += 12;
            if (modifier === "AM" && hour === 12) hour = 0;

            return hour;
        };

        let startHour = convertTo24(start);
        let endHour = convertTo24(end);

        if (endHour <= startHour) {
            endHour += 24;
        }

        return endHour - startHour;
    };
    const getStatusFromTab = () => {
        if (activeTab === "pending") return "PENDING";
        if (activeTab === "confirm") return "APPROVED";
        return "APPROVED";
    };
    useEffect(() => {
        if (isFocused) {
            console.log("Refreshing API based on tab:", activeTab);

            setOrders(null);
            setLoading(true);

            getClientBookings(getStatusFromTab());
        }
    }, [isFocused, activeTab]);
    useEffect(() => {
        if (route.params?.refresh) {
            getClientBookings(getStatusFromTab());
            navigation.setParams({ refresh: false });
        }
    }, [route.params?.refresh]);
    const renderItem = ({ item }) => {

        const dates =
            item.bookingStatus === "PENDING"
                ? item.bookingDates || []
                : item.confirmedBookingDates || []
        const startDate = dates.length > 0 ? dates[0] : "";
        const endDate = dates.length > 0 ? dates[dates.length - 1] : "";
        const totalDays = dates.length;

        const image =
            item.imageUrls?.find(img => img.thumbnailPath || img.filePath)?.thumbnailPath ||
            item.imageUrls?.find(img => img.thumbnailPath || img.filePath)?.filePath ||
            Images.video_shooting;
        const slotHours = calculateSlotHours(item.slotTimings);

        console.log("item.propertyName", item.propertyName)
        if (activeTab === "pending") {
            return (
                <View style={styles.pendingCard}>

                    {/* Top Section */}
                    <View style={styles.propertyRow}>

                        <Image source={{ uri: image }} style={styles.propertyImage} />

                        <View style={{ flex: 1 }}>

                            <Text style={styles.propertyTitle}>
                                {item.propertyName}
                            </Text>

                            <Text style={styles.propertyDate}>
                                {formatDate(startDate)} - {formatDate(endDate)} ({totalDays} Days)
                            </Text>

                            <Text style={styles.propertyTime}>
                                {item.slotType} ({item.slotTimings}){" "}
                                <Text style={styles.hoursText}>{slotHours} Hrs</Text>
                            </Text>
                        </View>

                    </View>

                    {/* Status Bar */}
                    <View style={styles.statusBar}>
                        <Ionicons name="warning-outline" size={16} color="#8a6d3b" />
                        <Text style={styles.statusBarText}>
                            Awaiting Owner's Approval
                        </Text>
                    </View>

                    {/* Info Message */}
                    <View style={styles.infoBox}>
                        <Text style={styles.infoText}>
                            If there's no response within 48 hours, Considering revising your request and sending it again
                        </Text>
                    </View>

                    {/* Buttons */}
                    <View style={styles.btnRow}>

                        <TouchableOpacity style={styles.editButton}>
                            <Text style={styles.editButtonText}>Edit Booking</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.resendButton}>
                            <Text style={styles.resendButtonText}>Resend Request</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={() => {
                                setSelectedBookingId(item.bookingId);
                                setCancelModal(true);
                            }}
                        >
                            <Text style={styles.cancelButtonText}>Cancel Request</Text>
                        </TouchableOpacity>

                    </View>

                </View>
            );
        }
        if (activeTab === "confirmed") {

            const slotHours = calculateSlotHours(item.slotTimings);

            return (
                <View style={styles.confirmCard}>

                    <Image source={{ uri: image }} style={styles.image} />

                    <View style={styles.confirmContent}>

                        <View style={styles.confirmTopRow}>

                            <Text style={styles.confirmTitle}>
                                {item.propertyName} - Entire Property
                            </Text>

                            <Ionicons name="ellipsis-vertical" size={18} color={theme.color} />

                        </View>

                        <Text style={styles.propertyDate}>
                            {formatDate(startDate)} - {formatDate(endDate)}
                        </Text>

                        <Text style={styles.propertyTime}>
                            {item.slotType} ({item.slotTimings}){" "}
                            <Text style={styles.hoursText}>{slotHours} Hrs</Text>
                        </Text>

                        <View style={styles.confirmButtonRow}>

                            <TouchableOpacity style={styles.manageButton}>
                                <Text style={styles.manageText}>
                                    Manage Bookings
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.cancelButtan}
                                onPress={() => {
                                    setSelectedBookingId(item.bookingId);
                                    setCancelModal(true);
                                }}
                            >
                                <Text style={styles.cancelText}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>

                        </View>

                    </View>

                </View>
            );
        }

        return (
            <View style={styles.card}>

                <Image source={{ uri: image }} style={styles.image} />

                <View style={{ flex: 1 }}>

                    <Text style={styles.title}>{item.propertyName}</Text>

                    <Text style={styles.date}>
                        {formatDate(startDate)} - {formatDate(endDate)} ({totalDays} days)
                    </Text>

                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={styles.payBtn}
                            onPress={async () => {
                                try {
                                    setLoadingId(item.bookingId); // ✅ only this card loads

                                    setTimeout(() => {
                                        navigation.navigate("BookingSummaryScreen", {
                                            bookingId: item.bookingId,
                                            bookingType: item.bookingType,
                                            slotType: item.slotType,
                                            slotTimings: item.slotTimings,
                                            confirmedBookingDates: item.confirmedBookingDates,
                                            totalDays: item.totalDays,
                                            pricePerDay: item.pricePerDay,
                                            subtotal: item.subtotal,
                                            discountPercent: item.discountPercent,
                                            discountAmount: item.discountAmount,
                                            amountAfterDiscount: item.amountAfterDiscount,
                                            gstPercent: item.gstPercent,
                                            gstAmount: item.gstAmount,
                                            netAmount: item.netAmount,
                                            bookingStatus: item.bookingStatus
                                        });

                                        setLoadingId(null); // reset
                                    }, 500);

                                } catch (error) {
                                    console.log("Navigation error:", error);
                                    setLoadingId(null);
                                }
                            }}
                        >
                            {loadingId === item.bookingId ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.btnText}>Pay Now</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={() => {
                                setSelectedBookingId(item.bookingId);
                                setCancelModal(true);
                            }}
                        >
                            <Text style={styles.btnText}>Cancel</Text>
                        </TouchableOpacity>

                    </View>
                </View>
                <Ionicons name="ellipsis-vertical" size={18} color={theme.color} />
            </View>
        );
    };
    if (loading || !orders) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" color="#00A2E8" />
            </View>
        );
    }
    return (
        <View style={styles.container}>

            <View style={styles.profileRow}>

                <View style={styles.avatarContainer}>
                    <Image
                        source={{
                            uri: profile?.userProfilePic || Images.profile_placeholder
                        }}
                        style={styles.avatar}
                    />

                    {profile?.userType === 'Industry User' && (
                        <View style={styles.rating}>
                            <Text style={styles.ratingText}>
                                {profile?.adminRating || "0"} ⭐
                            </Text>
                        </View>
                    )}
                </View>

                <View>

                    <Text style={styles.name}>{profile?.userName || "User"}</Text>

                    <Text style={styles.phone}>{fhCode}</Text>

                </View>

            </View>

            {/* Main Tabs */}

            <View style={styles.mainTabs}>
                <TouchableOpacity style={styles.activeMainTab}>
                    <Ionicons name="calendar-outline" size={20} />
                    <Text style={styles.mainTabText}> ORDERS</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.mainTab}>
                    <Ionicons name="home-outline" size={20} />
                    <Text style={styles.mainTabText}> Property List</Text>
                </TouchableOpacity>
            </View>

            {/* Sub Tabs */}

            <View style={styles.subTabs}>
                <TouchableOpacity
                    style={activeTab === "pay" ? styles.activeSubTab : styles.subTab}
                    onPress={() => {
                        setActiveTab("pay");
                        getClientBookings("APPROVED");
                    }}
                >
                    <Text style={styles.mainTabText}>Pay Now</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={activeTab === "pending" ? styles.activeSubTab : styles.subTab}
                    onPress={() => {
                        setActiveTab("pending");
                        getClientBookings("PENDING");
                    }}
                >
                    <Text style={styles.mainTabText}>Pending</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={activeTab === "confirm" ? styles.activeSubTab : styles.subTab}
                    onPress={() => {
                        setActiveTab("confirm");
                        getClientBookings("APPROVED");
                    }}
                >
                    <Text style={styles.mainTabText}>Booking Confirmed</Text>
                </TouchableOpacity>
            </View>

            <Modal
                visible={cancelModal}
                transparent
                animationType="slide"
            >

                <View style={styles.modalContainer}>

                    <View style={styles.modalBox}>

                        <Text style={styles.modalTitle}>Cancel Booking</Text>

                        <TextInput
                            placeholder="Enter reason"
                            value={cancelReason}
                            onChangeText={setCancelReason}
                            style={styles.input}
                            multiline
                            numberOfLines={3}
                        />

                        <View style={styles.modalButtons}>

                            <TouchableOpacity
                                style={styles.modalCancel}
                                onPress={() => setCancelModal(false)}
                            >
                                <Text style={{ color: "#fff" }}>Close</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.modalOk}
                                onPress={cancelBooking}
                            >
                                {btnLoading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={{ color: "#fff" }}>OK</Text>
                                )}
                            </TouchableOpacity>

                        </View>

                    </View>

                </View>

            </Modal>
            {activeTab === "pending" && (
                <View style={styles.importantBox}>

                    <Text style={styles.importantTitle}>
                        Important Information
                    </Text>

                    <Text style={styles.importantText}>
                        • You will not be charged until the owner accepts your booking.
                    </Text>

                    <Text style={styles.importantText}>
                        • You can modify or cancel your request anytime before approval.
                    </Text>

                </View>
            )}
            <FlatList
                data={orders}
                renderItem={renderItem}
                keyExtractor={(item) => item.bookingId.toString()}
            />

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        // backgroundColor: "#f2f2f2",
        padding: 10
    },

    profileRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10
    },

    avatarContainer: {
        alignItems: "center",
        marginRight: 10
    },

    avatar: {
        width: 70,
        height: 70,
        borderRadius: 10
    },

    rating: {
        backgroundColor: "#000",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginTop: 4,
        position: "absolute",
        top: 60
    },

    ratingText: {
        color: "#fff",
        fontSize: 12
    },
    name: {
        fontWeight: "bold",
        fontSize: 16
    },

    mainTabs: {
        flexDirection: "row",
        marginVertical: 10,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
        overflow: "hidden",
        backgroundColor: "#ddd"
    },

    mainTab: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        flex: 1,
        justifyContent: "center"
    },

    activeMainTab: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        backgroundColor: "#8ecae6",
        flex: 1,
        justifyContent: "center"
    },

    mainTabText: {
        fontWeight: "bold",
        color: "black"
    },
    subTabs: {
        flexDirection: "row",
        marginBottom: 10,
    },
    subTab: {
        flex: 1,
        backgroundColor: "#ddd",
        alignItems: "center",
        padding: 5,
    },
    activeSubTab: {
        flex: 1,
        backgroundColor: "#aaa",
        alignItems: "center",
        padding: 5
    },
    card: {
        flexDirection: "row",
        padding: 10,
        borderRadius: 10,
        marginBottom: 10,
        alignItems: "center",
        elevation: 2
    },

    image: {
        width: 90,
        height: 90,
        borderRadius: 6,
        marginRight: 10
    },

    title: {
        fontWeight: "bold"
    },

    date: {
        fontSize: 12,
        marginVertical: 4
    },

    buttonRow: {
        flexDirection: "row",
    },
    payBtn: {
        backgroundColor: "#03a9f4",
        paddingHorizontal: 16,
        paddingVertical: 2,
        borderRadius: 3,
        marginRight: 10
    },
    cancelButton: {
        backgroundColor: "#f44336",
        paddingHorizontal: 16,
        paddingVertical: 2,
        borderRadius: 3
    },
    btnText: {
        color: "#fff",
        fontWeight: "bold"
    },
    modalContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.5)"
    },

    modalBox: {
        width: "85%",
        borderRadius: 10,
        padding: 20
    },

    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
    },

    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 6,
        padding: 10,
        marginBottom: 15,
        height: 80,
        textAlignVertical: "top",
    },

    modalButtons: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    modalCancel: {
        backgroundColor: "#999",
        padding: 10,
        borderRadius: 6
    },
    modalOk: {
        backgroundColor: "#f44336",
        padding: 10,
        borderRadius: 6
    },
    pendingCard: {
        borderRadius: 8,
        marginBottom: 12,
        overflow: "hidden",
        elevation: 2
    },
    propertyRow: {
        flexDirection: "row",
        padding: 10
    },
    propertyImage: {
        width: 90,
        height: 65,
        borderRadius: 6,
        marginRight: 10
    },

    propertyTitle: {
        fontWeight: "bold",
        fontSize: 15,
        marginBottom: 2
    },

    propertyDate: {
        fontSize: 12,
    },

    propertyTime: {
        fontSize: 12,
    },
    hoursText: {
        fontWeight: "bold"
    },
    statusBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f3e4c7",
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderTopWidth: 1,
        borderColor: "#e3d6b6"
    },

    statusBarText: {
        marginLeft: 6,
        color: "#000000",
        fontSize: 13,
        fontWeight: "500"
    },

    infoBox: {
        backgroundColor: "#f7f7f7",
        padding: 10
    },

    infoText: {
        fontSize: 12,
        color: "#666"
    },

    btnRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        padding: 10
    },

    editButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#2196f3",
        borderRadius: 4,
        paddingVertical: 6,
        marginRight: 5,
        alignItems: "center",
        backgroundColor: "#03a9f4",
    },

    editButtonText: {
        color: "white",
        fontSize: 12,
        fontWeight: "500"
    },

    resendButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#f39c12",
        borderRadius: 4,
        paddingVertical: 6,
        marginHorizontal: 5,
        alignItems: "center",
        backgroundColor: "#ff9800"
    },

    resendButtonText: {
        color: "white",
        fontSize: 12,
        fontWeight: "500"
    },

    cancelBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#e74c3c",
        borderRadius: 4,
        paddingVertical: 6,
        marginLeft: 5,
        alignItems: "center",
        backgroundColor: "#f44336",
    },

    cancelButtonText: {
        color: "white",
        fontSize: 12,
        fontWeight: "500"
    },
    importantBox: {
        padding: 12,
        borderRadius: 6,
        marginBottom: 10,
        elevation: 2
    },

    importantTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 6
    },

    importantText: {
        fontSize: 12,
        marginBottom: 3
    },
    confirmCard: {
        flexDirection: "row",
        borderRadius: 8,
        padding: 10,
        marginBottom: 10,
        alignItems: "center",
        elevation: 2
    },
    confirmContent: {
        flex: 1
    },

    confirmTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    confirmTitle: {
        fontWeight: "bold",
        fontSize: 14,
        flex: 1
    },

    confirmButtonRow: {
        flexDirection: "row",
        marginTop: 6
    },

    manageButton: {
        backgroundColor: "#1e88e5",
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 4,
        marginRight: 10
    },

    manageText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "bold"
    },

    cancelButtan: {
        backgroundColor: "#f44336",
        paddingVertical: 4,
        paddingHorizontal: 45,
        borderRadius: 4
    },

    cancelText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "bold"
    }
});