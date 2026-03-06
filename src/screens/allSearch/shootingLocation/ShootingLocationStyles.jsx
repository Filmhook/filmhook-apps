import { StyleSheet } from "react-native";

export default StyleSheet.create({
    container: {
        flex: 1,
    },
    videoContainer: {
        position: 'relative',
        width: '100%',
        height: 250,
    },
    overlayButton: {
        position: 'absolute',
        bottom: 15,
        right: 15,
        backgroundColor: 'rgba(0,0,0,0.6)',
        borderRadius: 30,
        padding: 12,
    },
    scrollContent: {
        paddingHorizontal: 14,
        paddingBottom: 14,
    },
    favIcon2: {
        opacity: 0.5
    },
    shootingLocationText2: {
        fontSize: 14,
        color: '#999',
        marginTop: 8
    },
    applyDisable: {
        opacity: 0.5
    },
    modalShow: {
        position: 'absolute'
    },
    shootingLocationDiv: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40
    },
    shootingLocationText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center'
    },
    mediaModalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.95)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalSoundBtn: {
        position: "absolute",
        bottom: 30,
        right: 20,
        backgroundColor: "rgba(0,0,0,0.6)",
        padding: 10,
        borderRadius: 24,
        zIndex: 30,
    },
    modalMedia: {
        width: "100%",
        height: "80%",
    },

    closeBtn: {
        position: "absolute",
        top: 40,
        right: 20,
        zIndex: 20,
    },

    videoWrapper: {
        position: "relative",
        width: "100%",
        height: 220,
        backgroundColor: "red"
    },

    headerImage: {
        width: "100%",
        height: 220,
        backgroundColor: "#000",
    },
    videoSoundBtn: {
        position: "absolute",
        bottom: 10,
        right: 10,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 10,
        elevation: 10,
    },
    propertyContainer: {
        marginTop: 8,
    },
    propertyTypeRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    subCategoryWrapper: {
        marginTop: -20,
    },
    subCategoryImage: {
        width: 30,
        height: 30,
        borderRadius: 15,
        resizeMode: "contain",
    },

    propertyDetails: {
        marginLeft: 10,
        flex: 1,
    },

    propertyTitle: {
        fontSize: 16,
        fontWeight: "700",
    },

    subInfo: {
        fontSize: 13,
        marginTop: 2,
        fontWeight: "600"
    },

    ownerName: {
        color: "#0077c8",
        fontSize: 13,
        fontWeight: "600"
    },
    ratingBox2: {
        position: "absolute",
        right: 2,
        top: -50,
        flexDirection: "row",
        alignItems: "center",
    },
    ratingBox: {
        flexDirection: "row",
        alignItems: "center",
    },
    ratingText: {
        marginLeft: 4,
        fontSize: 14,
        fontWeight: "600",
    },

    locationTitle: {
        fontSize: 20,
        fontWeight: "700",
        marginTop: 12,
    },

    addressRow: {
        flexDirection: "row",
        marginTop: 8,
    },

    addressText: {
        flex: 1,
        fontSize: 13,
    },

    directionBtn: {
        alignItems: "center",
        marginLeft: 10,
    },

    directionText: {
        fontSize: 10,
        fontWeight: "600"
    },
    galleryImageicon: { width: 30, height: 25, resizeMode: "cover" },
    tabWrapper: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginTop: 20,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderColor: "#ddd",
    },

    tabText: {
        fontSize: 15,
        paddingBottom: 6,
    },

    activeTab: {
        color: "#0077c8",
        fontWeight: "700",
        borderBottomWidth: 2,
        borderColor: "#0077c8",
    },

    descriptionSection: {
        marginTop: 18,
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
    },

    descriptionText: {
        fontSize: 14,
        marginTop: 4,
        lineHeight: 18,
    },
    cardWrapper: {
        borderRadius: 12,
        backgroundColor: "#fff",
        marginTop: 20,
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 3,
    },

    cardHeader: {
        backgroundColor: "#35B7FF",
        paddingVertical: 12,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        alignItems: "center",
    },

    cardHeaderText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "700",
    },

    cardBody: {
        padding: 14,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
    },

    highlightGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },

    highlightItem: {
        width: "46%",
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 6,
    },

    highlightText: {
        marginLeft: 8,
        fontSize: 13,
        fontWeight: "600",
    },
    serviceRow: {
        paddingVertical: 4,
        justifyContent: "flex-start",
    },

    serviceLabel: {
        fontSize: 14,
        fontWeight: "700",
    },

    serviceValue: {
        fontSize: 13,
        marginTop: 4,
        lineHeight: 18,
    },

    serviceDivider: {
        height: 1,
        backgroundColor: "#e9e9e9",
        marginTop: 12,
    },
    requirementRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 8,
    },

    requirementTextWrap: {
        flex: 1,
    },

    requirementDocIcon: {
        paddingLeft: 12,
    },

    requirementTitle: {
        fontSize: 14,
        fontWeight: "700",
    },

    requirementDescription: {
        fontSize: 13,
        marginTop: 4,
        lineHeight: 18,
    },

    requirementDivider: {
        height: 1,
        backgroundColor: "#e9e9e9",
        marginTop: 12,
    },
    requirementPrice: {
        fontSize: 13,
        fontWeight: "700",
    },
    bottomSpace: {
        height: 120,
    },

    bottomBar: {
        position: "absolute",
        bottom: 0,
        width: "100%",
        padding: 14,
        borderTopWidth: 1,
        backgroundColor: "#fff",
        borderColor: "#ddd",

        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
    },

    dateButton: {
        backgroundColor: "#00A8FF",
        paddingVertical: 10,
        borderRadius: 8,
        width: "35%",
    },

    dateButtonText: {
        color: "#fff",
        textAlign: "center",
        fontSize: 16,
        fontWeight: "700",
    },
    /* 🔵 PRICING SECTION  */
    pricingToggleWrapper: {
        flexDirection: "row",
        backgroundColor: 'white',
        justifyContent: "space-between",
        marginBottom: 16,
    },

    pricingToggleBtn: {
        width: "48%",
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: "#b3e5fc",
        alignItems: "center",
    },

    pricingToggleActive: {
        backgroundColor: "#0077c8",
    },

    pricingToggleText: {
        color: "#fff",
        fontWeight: "700",
    },

    pricingHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 10,
        backgroundColor: 'transparent',
        borderBottomWidth: 1,
        borderColor: "#ccc",
    },

    shiftCol: { width: "50%", color: "black", fontWeight: "800" },
    hrsCol: { width: "12%", textAlign: "center", color: "black", fontWeight: "800" },
    discountCol: { width: "20%", textAlign: "center", color: "black", fontWeight: "800" },
    rateCol: { width: "18%", textAlign: "right", color: "black", fontWeight: "800" },

    pricingRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderColor: "#eee",
    },

    shiftLabel: { width: "40%", marginLeft: 8, fontSize: 13, },
    hrsLabel: { width: "12%", textAlign: "center", fontSize: 13, fontWeight: "800" },
    discountLabel: { width: "20%", textAlign: "center", fontSize: 13, fontWeight: "800", },
    rateLabel: { width: "18%", textAlign: "right", fontSize: 13, fontWeight: "800", },

    calendarWrapper: {
        marginTop: 20,
        marginBottom: 20,
        borderRadius: 10,
        overflow: "hidden",
        backgroundColor: "#fff",
        elevation: 3,
    },

    calendarHeader: {
        backgroundColor: "#eee",
        padding: 12,
        alignItems: "center",
    },

    calendarHeaderTitle: {
        fontSize: 16,
        fontWeight: "800",
        color: "black",
    },
    selectedDateBox: {
        marginTop: 12,
        padding: 10,
        backgroundColor: "#e8f4ff",
        borderRadius: 8,
    },

    selectedDateTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#0077c8",
    },

    selectedDateValue: {
        fontSize: 14,
        fontWeight: "600",
        color: "#000",
        marginTop: 4,
    },

    legendRow: {
        flexDirection: "row",
        backgroundColor: 'transparent',
        justifyContent: "space-between",
        marginTop: 12,
        width: "95%",
        padding: 3,
        marginLeft: 10,
    },
    legendItem: {
        flexDirection: "row",
        backgroundColor: 'transparent',
        alignItems: "center",
    },
    legendText: {
        marginLeft: 6,
        fontSize: 12,
        color: "#444",
    },
    legendAvailable: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: "#e8f4ff",
    },

    legendSelected: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: "#0077c8",
    },

    legendSold: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: "#ccc",
    },

    galleryWrapper: {
        marginTop: 10,
    },

    galleryToggleRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 16,
    },

    galleryToggleBtn: {
        width: "48%",
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: "#b3e5fc",
        alignItems: "center",
    },

    galleryToggleActive: {
        backgroundColor: "#0077c8",
    },

    galleryToggleText: {
        color: "#fff",
        fontWeight: "700",
    },

    galleryRow: {
        justifyContent: "space-between",
        marginBottom: 10,
    },

    galleryItem: {
        borderRadius: 8,
        overflow: "hidden",
        backgroundColor: "#000",
        marginBottom: 10,
    },

    galleryMedia: {
        width: "100%",
        height: "100%",
    },

    emptyText: {
        textAlign: "center",
        color: "#999",
        marginTop: 20,
    },

    playIconOverlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.25)",
    },

    playIcon: {
        width: 40,
        height: 40,
    },

    videoModalContainer: {
        flex: 1,
        backgroundColor: "black",
        justifyContent: "center",
    },

    fullscreenVideo: {
        width: "100%",
        height: "100%",
        backgroundColor: "black",
    },

    closeButton: {
        position: "absolute",
        top: 40,
        right: 20,
        zIndex: 10,
    },

    closeText: {
        color: "#fff",
        fontSize: 26,
        fontWeight: "bold",
    },
    /* SUMMARY SCREEN MAIN CARD */
    summaryScreen: {
        flex: 1,
        backgroundColor: "#E6F7FF",
        padding: 12,

    },

    shadowWrapper: {
        borderRadius: 34,
        backgroundColor: "transparent",

        shadowColor: "#000",
        shadowOpacity: 0.18,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,

        marginTop: 30,
    },
    roundedContainer: {
        backgroundColor: "#fff",
        borderRadius: 13,
        overflow: "hidden",
    },
    contentWrapper: {
        backgroundColor: "#fff",
        paddingBottom: 20,
    },

    summaryInnerHeader: {
        backgroundColor: "#35B7FF",
        paddingVertical: 14,
        alignItems: "center",
    },
    summaryInnerHeaderText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "800",
    },

    summarySection: {
        padding: 16,
        borderBottomWidth: 1,
        borderColor: "#e6e6e6",
        position: "relative",
    },

    summaryLabel: {
        fontSize: 16,
        fontWeight: "700",
        marginBottom: 6,
        color: "#000",
    },

    summaryRange: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
        marginBottom: 6,
    },

    summaryInfo: {
        fontSize: 14,
        marginTop: 4,
        color: "#000",
        fontWeight: "500",
    },

    summaryCenterTitle: {
        fontSize: 18,
        color: "#000",
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 12,
    },

    summarySaved: {
        fontSize: 14,
        color: "#FF9800",
        fontWeight: "700",
        marginTop: 4,
    },

    summaryTax: {
        fontSize: 14,
        fontWeight: "700",
        color: "#0077C8",
        marginTop: 4,

    },

    netAmount: {
        fontSize: 18,
        fontWeight: "800",
        color: "#000",
    },

    inclTaxText: {
        fontSize: 12,
        fontWeight: "600",
        textAlign: "right",
        marginTop: 4,
        color: "#444",
    },
    dived: {
        borderWidth: 1,
        borderColor: "#e6e6e6",
        top: 5
    },
    rowBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 6,
    },

    /* Circle Days Bubble */
    dayBubble: {
        position: "absolute",
        right: 18,
        top: 14,
        backgroundColor: "#35B7FF",
        paddingVertical: 20,
        paddingHorizontal: 12,
        borderRadius: 50,
        elevation: 4,
    },
    dayBubbleText: {
        color: "#fff",
        fontWeight: "800",
        fontSize: 14,
    },

    /* PAY NOW BUTTON */
    payNowBtn: {
        backgroundColor: "#00A8FF",
        paddingVertical: 12,
        marginHorizontal: 20,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 16,
    },
    payNowText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
    },

    /* NOTES */
    summaryNotesTitle: {
        fontSize: 13,
        fontWeight: "800",
        color: "#0077C8",
        marginLeft: 20,
        marginTop: 14,
    },
    summaryNote: {
        fontSize: 12,
        color: "#444",
        marginLeft: 20,
        marginTop: 2,
    },

    bold: { fontWeight: "700", color: "black" },
    /* ---------------------------
   NEARBY LOCATION CARD
---------------------------- */
    nearbyCard: {
        backgroundColor: "#fff",
        borderRadius: 14,
        marginTop: 18,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 6,
        elevation: 5,
    },

    nearbyHeader: {
        backgroundColor: "#00A8FF",
        paddingVertical: 12,
        alignItems: "center",
    },

    nearbyHeaderText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
    },

    /* Tabs */
    nearbyTabsRow: {
        flexDirection: "row",
        backgroundColor: "#f5f5f5",
    },

    nearbyTab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: "center",
        borderBottomWidth: 1,
        borderColor: "#ccc",
    },

    nearbyTabActive: {
        backgroundColor: "#555",
        borderBottomWidth: 0,
    },

    nearbyTabText: {
        fontSize: 13,
        color: "#333",
        fontWeight: "600",
    },

    nearbyTabTextActive: {
        color: "#fff",
    },

    /* Content Area */
    nearbyContent: {
        padding: 14,
    },

    contentTitle: {
        fontSize: 14,
        fontWeight: "700",
        marginBottom: 6,
        color: "#000",
    },

    contentRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 6,
    },

    placeName: {
        width: "75%",
        fontSize: 13,
        color: "#000",
    },

    distance: {
        fontSize: 13,
        color: "#000",
        width: "20%",
        textAlign: "right",
    },

    seeMore: {
        color: "#0096FF",
        marginTop: 6,
        fontSize: 13,
        fontWeight: "600",
    },
    /* --------------------------
   REVIEW CARD
--------------------------- */
    reviewCard: {
        borderRadius: 14,
        marginTop: 20,
        paddingBottom: 10,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 6,
        elevation: 6,
        position: 'relative'
    },
    reviewHeader: {
        backgroundColor: "#00A8FF",
        paddingVertical: 12,
        paddingHorizontal: 14,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderTopLeftRadius: 14,
        borderTopRightRadius: 14,
    },
    reviewHeaderTitle: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "700",
    },
    addReviewBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },

    addReviewText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },

    /* REVIEW ROW */
    reviewRow: {
        padding: 10,
        backgroundColor: 'white',
    },

    reviewAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },

    reviewRight: {
        flex: 1,
        position: "relative",
        backgroundColor: 'white'
    },

    reviewImagesRow: {
        flexDirection: "row",
        gap: 6,
        backgroundColor: 'white'
    },

    reviewImage: {
        width: 60,
        height: 60,
        borderRadius: 6,
    },

    extraImagesBox: {
        width: 60,
        height: 60,
        borderRadius: 6,
        backgroundColor: "#d3c5a1",
        alignItems: "center",
        justifyContent: "center",
    },

    extraImagesText: {
        fontSize: 18,
        fontWeight: "700",
        color: 'black'
    },

    reviewName: {
        fontSize: 12,
        fontWeight: "700",
        marginBottom: 6,
        textAlign: "center",
        color: 'black'
    },


    starRow: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: 'white'
    },

    reviewText: {
        marginLeft: 6,
        fontSize: 13,
        flex: 1,
        color: 'black',
        lineHeight: 18,
    },

    likeReplyRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 8,
        overflow: "visible",
        backgroundColor: 'white'
    },

    replyText: {
        color: "#0096FF",
        fontWeight: "700",
    },

    moreBtn: {
        marginLeft: "auto",
    },
    reviewLocation: {
        color: "#777",
        fontSize: 12,
        marginTop: 4,
    },

    reviewDivider: {
        height: 1,
        backgroundColor: "#ddd",
        marginHorizontal: 14,
    },

    popupMenu: {
        position: "absolute",
        right: 0,
        top: 28,
        backgroundColor: "#fff",
        paddingVertical: 6,
        borderRadius: 6,
        elevation: 4,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowOffset: { width: 0, height: 2 },
        width: 120,
        zIndex: 9999,
    },
    popupItem: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        fontSize: 14,
        color: 'black'
    },
    popupItem1: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        fontSize: 14,
        color: "red"
    },
    replyInputContainer: {
        marginTop: 10,
        backgroundColor: "#f5f5f5",
        padding: 10,
        borderRadius: 8,
    },

    replyInput: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 6,
        paddingHorizontal: 10,
        height: 40,
        marginBottom: 8,
    },
    sendReplyBtn: {
        backgroundColor: "#00A8FF",
        paddingVertical: 8,
        borderRadius: 6,
        alignSelf: "flex-end",
        paddingHorizontal: 12,
    },
    sendReplyText: {
        color: "#fff",
        fontWeight: "600",
    },
    ownerReplyWrapper: {
        marginTop: 10,
        marginLeft: 20,
    },
    ownerReplyCard: {
        backgroundColor: "#f6f7f8",
        padding: 10,
        borderRadius: 10,
        position: "relative",
    },
    ownerReplyHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 4,
    },
    ownerSection: {
        flexDirection: "row", alignItems: "center", gap: 6
    },
    ownerReplyName: {
        fontSize: 13,
        fontWeight: "700",
        color: "#222",
    },
    ownerReplyTime: {
        fontSize: 11,
        color: "#777",
    },
    ownerReplyText: {
        fontSize: 13,
        color: "#333",
        lineHeight: 18,
    },
    ownerReplyMenu: {
        position: "absolute",
        top: 24,
        right: 6,
        backgroundColor: "#fff",
        borderRadius: 6,
        elevation: 4,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowOffset: { width: 0, height: 2 },
        width: 120,
        zIndex: 9999,
    },
    reviewTitleRow: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        backgroundColor: 'white'
    },

    reviewTime: {
        fontSize: 12,
    },
    likeBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 14,
    },

    likeCount: {
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 2,
        paddingLeft: 3,
        color: 'black'
    },
    profileContainer: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 8,
        backgroundColor: 'white',
    },
    profileLeft: {
        width: 70,
        alignItems: "center",
        marginRight: 10,
        backgroundColor: 'white'
    },
    profileRight: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: 'white'
    },
    modalOverlay: {
        // position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "transparent",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
    },

    reviewModal: {
        width: "90%",
        // backgroundColor: "#1c1c1c",
        borderRadius: 16,
        padding: 16,

    },

    modalClose: {
        position: "absolute",
        top: 12,
        right: 12,
        zIndex: 10,
    },

    modalTitle: {
        // color: "#fff",
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 12,
    },

    ratingRow: {
        flexDirection: "row",
        marginBottom: 14,
        gap: 6,
    },

    modalInput: {
        // backgroundColor: "#000",
        borderRadius: 10,
        height: 100,
        padding: 12,
        color: "#fff",
        textAlignVertical: "top",
        marginBottom: 14,
    },

    addPhotosBtn: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#00A8FF",
        borderRadius: 10,
        paddingVertical: 10,
        justifyContent: "center",
        marginBottom: 16,
    },

    addPhotosText: {
        color: "#00A8FF",
        fontWeight: "600",
        marginLeft: 6,
    },

    submitReviewBtn: {
        backgroundColor: "#00A8FF",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
    },

    submitBtnVisible: {
        backgroundColor: "#00A8FF",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        opacity: 0.7
    },

    submitReviewText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
    },
    previewRow: {
        flexDirection: "row",
        marginBottom: 14,
        gap: 10,
    },

    previewWrapper: {
        position: "relative",
        marginRight: 10,
        marginVertical: 10
    },

    previewImage: {
        width: 80,
        height: 80,
        borderRadius: 10,
    },

    removeImageBtn: {
        position: "absolute",
        top: -1,
        right: -1,
        backgroundColor: "#fff",
        borderRadius: 10,
    },
    previewScroll: {
        paddingVertical: 8,
    },
    modalOverlaycontainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center'
    },

    modalContainer: {
        width: '85%',
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 20,
        alignItems: 'center'
    },

    percentage: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 10
    },

    progressBarBackground: {
        width: '100%',
        height: 6,
        backgroundColor: '#e0e0e0',
        borderRadius: 10,
        marginBottom: 15
    },

    progressBarFill: {
        width: '100%',
        height: 6,
        backgroundColor: '#1DA1F2',
        borderRadius: 10
    },

    modalTitletext: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 10,
        textAlign: 'center'
    },

    modalDesc: {
        fontSize: 13,
        color: '#666',
        textAlign: 'center',
        marginBottom: 8
    },

    okButton: {
        marginTop: 15,
        backgroundColor: '#1DA1F2',
        paddingVertical: 10,
        paddingHorizontal: 40,
        borderRadius: 8
    },

    okText: {
        color: '#fff',
        fontWeight: '600'
    }
});