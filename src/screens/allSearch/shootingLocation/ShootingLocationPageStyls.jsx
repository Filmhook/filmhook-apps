import { Dimensions, StyleSheet, } from "react-native";
import { responsiveFontSize, responsiveHeight, responsiveWidth } from "react-native-responsive-dimensions";
const { width } = Dimensions.get("window");
export default StyleSheet.create({
  screen: { flex: 1, },
  container: { paddingHorizontal: 12,  flex: 1 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: '100%',
    marginBottom: 10,
  },
  leftColumn: {
    width: '50%',
    flexDirection: "column",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  allSearchWrap: {
    marginTop: -2, paddingLeft: 70
  },

  allSearch: {
    color: "#00a2e8",
    fontSize: 13,
    fontWeight: "600",
  },

  headerRight: {
    width: '100%',
    flexDirection: "row",
    alignItems: "center",
  },
  listProperty: {
    color: "#ff8c00",
    fontSize: 12,
    marginRight: 8,
    fontWeight: "600",
  },
  iconHeart: {
    padding: 6,
    alignItems: "center",
  },
  Favorite: {
    fontWeight: "600",
    fontSize: 12
  },
  floatingButton: {
    borderRadius: responsiveWidth(2),
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    height: '80%',
    flexDirection: 'row',
    width: 140,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  floatingButtonIcon: {
    height: responsiveHeight(4),
    width: responsiveWidth(9),
  },
  /* Search box */
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    height: 44,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
    elevation: 2,
  },
  searchInput: { flex: 1, color: 'black', marginHorizontal: 8, fontSize: 14, paddingLeft: 60, },
  /* Date row */
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    height: 44,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 1,
  },

  dateLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingLeft: 10,
    gap: 8,
  },

  dateText: {
    color: "#9b9b9b",
    fontSize: 13,
  },

  icon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
  },

  searchBtn: {
    backgroundColor: "#00a2e8",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 6,
  },

  searchBtnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 17,
  },

  tabsRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  tabBtnOutline: {
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 18,
    marginRight: 8,
    elevation: 1,
  },
  tabActive: {
    backgroundColor: "#00a2e8",
    elevation: 2,
  },
  tabText: { color: "#333", fontWeight: "700", fontSize: 12 },
  tabTextActive: { color: "#fff" },
  textbollywood: { paddingHorizontal: 5, },
  tabTextbolly: { fontWeight: "600" },

  /* List */
  listContent: { paddingBottom: 200 },
  columnWrap: { justifyContent: "space-between", marginBottom: 12 },

  /* Card */
  card: {
    width: (width - 30) / 2 - 6,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },

  imageWrapper: { position: "relative", backgroundColor: "#eee", },
  cardImage: {
    width: "100%",
    height: undefined,
    aspectRatio: 1.2,
  },
  leftBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#fff",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    elevation: 2,
  },
  badgeText: { fontSize: 12, fontWeight: "700", color: "#333" },
  favBtn: {
    position: "absolute",
    top: 8,
    right: 18,
    width: 28,
    height: 28,
    borderRadius: 16,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },
  favOpacity: {
    position: "absolute",
    top: 8,
    right: 18,
    width: 28,
    height: 28,
    borderRadius: 16,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    opacity: 0.5
  },
  favBtn2: {
    opacity: 0.5
  },
  cardBody: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 10,
  },
  cardTitle: { fontWeight: "700", fontSize: 13, color: "#222" },
  cardSubTitle: { color: "#0077c8", fontSize: 11, marginTop: 2, },
  sectionTitle: {
    fontWeight: "700",
    marginTop: 8,
    fontSize: 12,
    marginBottom: 2,
    alignSelf: "center"
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  priceRowLast: {
    marginBottom: 0,
  },
  priceLabel: { fontSize: 10, width: "28%", fontWeight: "800", },
  priceHrs: { width: 26, textAlign: "center", fontSize: 10 },
  discountChip: {
    minWidth: 25,
    paddingHorizontal: 6,
    paddingVertical: 4,
    backgroundColor: "#e6f7e9",
    borderRadius: 6,
    marginHorizontal: 6,
    alignItems: "center",
  },
  discountText: { color: "#1f8a3b", fontSize: 10, fontWeight: "700" },
  priceValue: {
    flex: 1,
    minWidth: 35,
    textAlign: "right",
    fontSize: 10,
    color: "#222",
  },
  sectionDivider: {
    height: 0.5,
    backgroundColor: "#ddd",
    marginVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0.5 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 1,
  },
  locationDivider: {
    borderBottomWidth: 0.4,
    borderColor: "#ddd",
    paddingBottom: 2,
    marginBottom: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0.5 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    backgroundColor: "#fff",
    elevation: 2,
    marginTop: 5
  },
  listPropertyText: {
    fontSize: responsiveFontSize(1.5),
    fontWeight: "bold",
    width: responsiveWidth(20),
    textAlign: "center",
  },
  writeIconWrapper: {
    height: responsiveHeight(4.5),
    width: responsiveWidth(8),
    backgroundColor: 'white',
    justifyContent: "center",
    alignItems: "center",
  },
  emptyWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#444",
    marginTop: 10,
  },

  emptySub: {
    fontSize: 13,
    color: "#999",
    marginTop: 4,
    textAlign: "center",
    paddingHorizontal: 30,
  },
  closeBtn: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    alignItems: 'center'
  },
  calendarContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: 'black'
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 6,
    color: 'black'
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    backgroundColor: 'transparent'
  },
  optionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  optionActive: {
    backgroundColor: "#0077c8",
    borderColor: "#0077c8",
  },
  optionText: {
    fontSize: 13,
    color: "#555",
  },
  optionTextActive: {
    color: "#fff",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    backgroundColor: 'transparent'
  },
  cancelBtn: {
    fontSize: 15,
    color: "#777",
  },
  applyBtn: {
    backgroundColor: "#0077c8",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  applyText: {
    color: "#fff",
    fontWeight: "600",
  },
  menuContainer: {
    position: 'absolute',
    top: 12,
    right: -3,
    zIndex: 10,
  },
});