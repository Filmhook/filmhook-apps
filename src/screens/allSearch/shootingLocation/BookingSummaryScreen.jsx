import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import moment from "moment";
import { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { shootingLocationServices } from "../../../hooks/services";
import styles from "./ShootingLocationStyles";
export default function BookingSummaryScreen({ route }) {
  const {
    selectedDates = [],
    shift = {},
    propertyType = "",
    price = 0,
    discount = 0,
    bookingId,
    bookingType,
    slotType,
    slotTimings,
    totalDays,
    pricePerDay,
    subtotal,
    discountPercent,
    discountAmount,
    amountAfterDiscount,
    gstPercent,
    gstAmount,
    netAmount,
    industryId,
    bookingStatus,
   confirmedBookingDates = []
  } = route.params;
  console.log("shif", bookingId,
    bookingType,
    slotType,
    slotTimings,
    totalDays,
    pricePerDay,
    subtotal,
    discountPercent,
    discountAmount,
    amountAfterDiscount,
    gstPercent,
    gstAmount,
    netAmount,
    industryId, bookingStatus, confirmedBookingDates)
  const sorted = [...selectedDates].sort(
    (a, b) => new Date(a) - new Date(b)
  );
  const getSlotTiming = (label = "") => {
    const match = label.match(/\(([^)]+)\)/);
    return match ? match[1] : "";
  };
  const [showRequestModal, setShowRequestModal] = useState(false);
  const days = sorted.length;
  const navigation = useNavigation();
  const sortedDates = [...confirmedBookingDates].sort(
    (a, b) => new Date(a) - new Date(b)
  );

  const formattedRange =
    sortedDates.length === 1
      ? moment(sortedDates[0]).format("MMM DD, YYYY")
      : `${moment(sortedDates[0]).format("MMM DD")} - ${moment(
        sortedDates[sortedDates.length - 1]
      ).format("MMM DD, YYYY")}`;
  const getSlotHours = (timing) => {
    if (!timing) return 0;

    const [start, end] = timing.split("-").map(t => t.trim());

    const startTime = moment(start, "h A");
    const endTime = moment(end, "h A");

    return endTime.diff(startTime, "hours");
  };
  const totalHours = getSlotHours(slotTimings);
  const generateTxnId = () => `TXN${Date.now()}`;
  const handlePayment = async () => {
      try {
          const userId = await AsyncStorage.getItem("userId");
          const fullName = await AsyncStorage.getItem("username");
          const email = await AsyncStorage.getItem("mail");
          const phoneNumber = await AsyncStorage.getItem("mobileNumber");

          if (!userId || !bookingId) {
              alert("Missing user or booking details");
              return;
          }

          const txnid = generateTxnId();

          const payload = {
              bookingId: Number(bookingId),
              txnid,
              userId: Number(userId),
              amount: netAmount,
              fullName,
              email,
              phoneNumber,
          };

          console.log("Payment Payload:", payload);

          const response =
              await shootingLocationServices.createPayment(payload);
          console.log("response", response)
          navigation.navigate("PaymentScreen", {
              txnid: response.data.txnid,
              amount: Number(response.data.amount),
              firstname: response.data.fullName,
              email: response.data.email,
              phone: response.data.phoneNumber,
              productinfo: "Shooting Location Booking",
              industryId: industryId,
          });

      } catch (error) {
          console.log("Payment error:", error?.response?.data || error);
          alert("Payment failed. Please try again.");
      }
  };

  return (
    <ScrollView style={styles.summaryScreen}>
      <View style={styles.shadowWrapper}>
        <View style={styles.roundedContainer}>

          <View style={styles.contentWrapper}>
            <View style={styles.summaryInnerHeader}>
              <Text style={styles.summaryInnerHeaderText}>Booking Summary & Charges</Text>
            </View>

            {/* Dates + property info */}
            <View style={styles.summarySection}>
              <Text style={styles.summaryLabel}>Your Booking Dates</Text>

              <Text style={styles.summaryRange}>{formattedRange}</Text>

              {/* Bubble for days */}
              <View style={styles.dayBubble}>
                <Text style={styles.dayBubbleText}>{totalDays} Days</Text>
              </View>

              <Text style={styles.summaryInfo}>
                <Text style={styles.bold}>Property Type: </Text>
                {bookingType}
              </Text>

              <Text style={styles.summaryInfo}>
                <Text style={styles.bold}>Slot Type: </Text>
                {slotType}
              </Text>

              <Text style={styles.summaryInfo}>
                <Text style={styles.bold}>Slot Timings: </Text>
                {slotTimings}
              </Text>
              <Text style={styles.summaryInfo}>
                <Text style={styles.bold}>Total Hours: </Text>
                {totalHours} hr
              </Text>
            </View>

            {/* Price Breakdown */}
            <View style={styles.summarySection}>
              <Text style={styles.summaryCenterTitle}>Price Breakdown</Text>

              <View style={styles.rowBetween}>
                <Text style={styles.summaryInfo}>Price Per Day</Text>
                <Text style={styles.bold}>₹ {pricePerDay}</Text>
              </View>

              <View style={styles.rowBetween}>
                <Text style={styles.summaryInfo}>Subtotal  <Text>({totalDays} Days)</Text></Text>
                <Text style={styles.bold}>₹ {subtotal}</Text>
              </View>

              {discountPercent > 0 && (
                <View style={styles.rowBetween}>
                  <Text style={styles.summarySaved}>You Saved</Text>
                  <Text style={styles.summarySaved}>₹ {discountAmount}</Text>
                </View>
              )}

              {discountPercent > 0 && (
                <View style={styles.rowBetween}>
                  <Text style={styles.summaryInfo}>
                    Amount After Discount ({discountPercent}%)
                  </Text>
                  <Text style={styles.bold}>₹ {amountAfterDiscount}</Text>
                </View>
              )}


              <View style={styles.rowBetween}>
                <Text style={styles.summaryTax}>Taxes & Fees (18%)</Text>
                <Text style={styles.summaryTax}>+ ₹ {gstAmount.toFixed(2)}</Text>
              </View>
              <View style={styles.dived}></View>
              <View style={[styles.rowBetween, { marginTop: 10 }]}>
                <Text style={[styles.summaryInfo, styles.bold]}>Net Amount</Text>
                <Text style={styles.netAmount}>₹ {netAmount.toFixed(2)}</Text>
              </View>

              <Text style={styles.inclTaxText}>(Incl. all taxes)</Text>
            </View>

            {/* PAY NOW BUTTON */}
            <TouchableOpacity
              style={styles.payNowBtn}
              onPress={() => {
                if (bookingStatus === "APPROVED") {
                  handlePayment();   // call payment function
                } else {
                  setShowRequestModal(true);
                }
              }}
            >
              <Text style={styles.payNowText}>
                {bookingStatus === "APPROVED"
                  ? "Pay Now"
                  : "Sending Booking Request"}
              </Text>
            </TouchableOpacity>
            <Modal
              transparent={true}
              visible={showRequestModal}
              animationType="fade"
            >
              <View style={styles.modalOverlaycontainer}>
                <View style={styles.modalContainer}>

                  <Text style={styles.percentage}>100%</Text>

                  <View style={styles.progressBarBackground}>
                    <View style={styles.progressBarFill} />
                  </View>

                  <Text style={styles.modalTitletext}>
                    Request Submitted Successfully
                  </Text>

                  <Text style={styles.modalDesc}>
                    Your shoot location request has been sent to the property owner for review.
                  </Text>

                  <Text style={styles.modalDesc}>
                    You will be notified once the owner responds. After approval,
                    you can proceed with the payment to confirm your booking.
                  </Text>

                  <TouchableOpacity
                    style={styles.okButton}
                    onPress={() => setShowRequestModal(false)}
                  >
                    <Text style={styles.okText}>OK</Text>
                  </TouchableOpacity>

                </View>
              </View>
            </Modal>
            {/* Notes */}
            <Text style={styles.summaryNotesTitle}>NOTES</Text>
            <Text style={styles.summaryNote}>
              Additional services can be billed separately.
            </Text>
            <Text style={styles.summaryNote}>
              Damages will be charged if applicable.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

