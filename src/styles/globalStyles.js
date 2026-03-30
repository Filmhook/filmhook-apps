import { StyleSheet } from 'react-native';

const globals = StyleSheet.create({
    opacity50: {
        opacity: 0.5,
    },
    width_height_full: { width: '100%', height: '100%' },
    ml_0: { marginLeft: 0 },
    ml_8: { marginLeft: 8 },
    ml_20: { marginLeft: 20 },

    mr_4: { marginRight: 4 },
    mt_15: { marginTop: 15 },
    mt_10: { marginTop: 10 },

    m_0: { margin: 0 },

    mb_8: { marginBottom: 8, marginTop: 5 },

    mv_12: { marginVertical: 12 },
    mv_8: { marginVertical: 8 },

    p_0: { padding: 0 },
    p_12: { padding: 12 },
    pb_20: { paddingBottom: 20 },

    fdColumn: {
        flexDirection: 'column'
    },
    fdRow: {
        flexDirection: 'row',
    },
    align_center: { alignItems: 'center' },
    align_flex_start: { alignItems: "flex-start" },
    align_flex_end: { alignItems: "flex-end" },
    align_self_end: { alignSelf: 'flex-end' },
    justify_between: { justifyContent: 'space-between' },

    gap_10: { gap: 10 },
    
    textBlack: {
        color: "black"
    },
    textGray: {
        color: "gray"
    },
    flex_1: { flex: 1 },
    textWhite: {
        color: "white",
        fontSize:12
    },
    textRed: {
        color: "red"
    },
    max_w_40: { maxWidth: 40 },
    colorPrimary: { color: "#00A2E8" },
    colorSuccess: { color: 'green' },
    bgColorGray: { backgroundColor: '#aaa' },
    bgColorPrimary: { backgroundColor: "#00A2E8" },
    position_relative: { position: 'relative' }
});


export default globals;