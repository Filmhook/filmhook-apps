import moment from "moment";
import { useContext, useMemo, useState } from "react";
import { Calendar } from "react-native-calendars";
import { Text, View } from "../../../components/themed";
import { ThemeContext } from "../../../theme/ThemeProvider";
import styles from "./ShootingLocationStyles";

export default function CalendarSection({
    availableDates = [],
    onDateChange,
}) {
    const today = moment().startOf("day");
    const [selected, setSelected] = useState([]);
    const [currentMonth, setCurrentMonth] = useState(
        moment().format("YYYY-MM")
    );
    const theme = useContext(ThemeContext);
    const monthAvailable = useMemo(() => {
        return availableDates
            .filter(d =>
                d.startsWith(currentMonth) &&
                moment(d).isSameOrAfter(today)
            )
            .sort((a, b) => new Date(a) - new Date(b));
    }, [availableDates, currentMonth, today]);
    const bookedDates = useMemo(() => {
        if (monthAvailable.length < 2) return [];

        const first = moment(monthAvailable[0]);
        const last = moment(monthAvailable[monthAvailable.length - 1]);

        const windowDates = [];
        let day = first.clone();

        while (day.isSameOrBefore(last)) {
            windowDates.push(day.format("YYYY-MM-DD"));
            day.add(1, "day");
        }

        return windowDates.filter(d => !monthAvailable.includes(d));
    }, [monthAvailable]);

    const sortedSelected = [...selected].sort(
        (a, b) => new Date(a) - new Date(b)
    );

    const formattedSelected =
        sortedSelected.length === 0
            ? ""
            : sortedSelected.length === 1
                ? moment(sortedSelected[0]).format("MMM DD, YYYY")
                : `${moment(sortedSelected[0]).format("MMM DD")} - ${moment(
                    sortedSelected[sortedSelected.length - 1]
                ).format("MMM DD, YYYY")} (${sortedSelected.length} days)`;

    const markedDates = useMemo(() => {
        const marked = {};

        /* 🔴 BOOKED */
        bookedDates.forEach(date => {
            marked[date] = {
                disabled: true,
                disableTouchEvent: true,
                customStyles: {
                    container: { backgroundColor: "#ccc" },
                    text: { color: "#666", fontWeight: "700" },
                },
            };
        });

        /* 🟢 AVAILABLE */
        monthAvailable.forEach(date => {
            marked[date] = {
                disabled: false,
                customStyles: {
                    container: {
                        backgroundColor: "#fff",
                        borderWidth: 2,
                        borderColor: "#0077c8",
                        borderRadius: 20,
                    },
                    text: {
                        color: "#0077c8",
                        fontWeight: "700",
                    },
                },
            };
        });

        /* 🔵 SELECTED (OVERRIDE) */
        selected.forEach(date => {
            marked[date] = {
                selected: true,
                customStyles: {
                    container: {
                        backgroundColor: "#0077c8",
                        borderRadius: 20,
                    },
                    text: {
                        color: "#fff",
                        fontWeight: "700",
                    },
                },
            };
        });

        return marked;
    }, [monthAvailable, bookedDates, selected]);

    const handleDayPress = (day) => {
        const date = day.dateString;

        if (!monthAvailable.includes(date)) return;
        if (moment(date).isBefore(today)) return;

        const updated = selected.includes(date)
            ? selected.filter(d => d !== date)
            : [...selected, date];

        setSelected(updated);
        onDateChange && onDateChange(updated);
    };

    return (
        <View style={styles.calendarWrapper}>
            <View style={[styles.calendarHeader, { backgroundColor: theme.backgroundColorSecondary }]}>
                <Text style={styles.calendarHeaderTitle}>Select Date</Text>
            </View>
            <Calendar
                markingType="custom"
                markedDates={markedDates}
                onDayPress={handleDayPress}
                onMonthChange={(month) =>
                    setCurrentMonth(
                        `${month.year}-${String(month.month).padStart(2, "0")}`
                    )
                }
                theme={{
                    backgroundColor: { backgroundColor: theme.backgroundColor },
                    calendarBackground: { backgroundColor: theme.backgroundColor },
                    textSectionTitleColor: theme.placeholderColor,
                    selectedDayBackgroundColor: '#00adf5',
                    selectedDayTextColor: '#ffffff',
                    todayTextColor: '#00adf5',
                    dayTextColor: theme.color,
                    textDisabledColor: '#dd99ee',
                    monthTextColor: theme.color,
                    arrowColor: theme.color,
                }}
            />

            <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                    <View style={styles.legendAvailable} />
                    <Text style={styles.legendText}>Available</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={styles.legendSelected} />
                    <Text style={styles.legendText}>Selected</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={styles.legendSold} />
                    <Text style={styles.legendText}>Sold</Text>
                </View>
            </View>

            {selected.length > 0 && (
                <View style={styles.selectedDateBox}>
                    <Text style={styles.selectedDateTitle}>Selected Date</Text>
                    <Text style={styles.selectedDateValue}>
                        {formattedSelected}
                    </Text>
                </View>
            )}
        </View>
    );
}