import React, { useState } from 'react';
import { View, Button, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

const DateInputField = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [editedDate, setEditedDate] = useState('');

  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || new Date();
    setShowDatePicker(false);
    setSelectedDate(currentDate);
    setEditedDate(currentDate.toISOString().slice(0, 10)); // Update editedDate when date is changed
  };

  const openDatePicker = () => {
    setShowDatePicker(true);
  };
  // console.log(editedDate)

  return (
    <View>
      <Button title="Select Date" onPress={openDatePicker} />
      {showDatePicker && (
        <DateTimePicker value={selectedDate} mode="date" display="default" onChange={onChange} />
      )}
      <TextInput
        placeholder="YYYY-MM-DD"
        value={editedDate}
        onChangeText={setEditedDate} // Update editedDate when TextInput changes
      />
    </View>
  );
};

export default DateInputField;

//---------------------------------------------------
// import React, { useState } from 'react';
// import { View, TextInput, Button } from 'react-native';
// import DateTimePicker from '@react-native-community/datetimepicker';

// const DateInput = () => {
//   const [date, setDate] = useState(new Date());

//   const handleDateChange = (event, selectedDate) => {
//     const currentDate = selectedDate || date;
//     setDate(currentDate);
//   };

//   return (
//     <View>
//       <DateTimePicker
//         testID="dateTimePicker"
//         value={date}
//         mode="date"
//         is24Hour={true}
//         display="default"
//         onChange={handleDateChange}
//       />
//       <TextInput
//         style={{ height: 40, borderColor: 'gray', borderWidth: 1, marginTop: 10, paddingHorizontal: 10 }}
//         onChangeText={(text) => setDate(text)}
//         value={date.toISOString().split('T')[0]} // Display in yyyy-mm-dd format
//         keyboardType="numeric"
//       />
//     </View>
//   );
// };

// export default DateInput;
