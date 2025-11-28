import React from 'react';
import { View, Button } from 'react-native';

export default function TestScreen() {
  const handleUpload = async () => {
    try {
      // your JSON object for company field
      const companyData = {
        companyName: 'FilmM',
        location: 'Chenai',
        companyType: 'IT',
        gstRegistered: true,
        businessCertificate: true,
        businessCertificateNumber: 'gygeyg',
        gstNumber: '22AAAAA0000A1Z5',
        state: 'Telangana',
        userId: 6,
        houseNumber: 'Plot 123',
        landMark: 'Film Nagar',
        pinCode: '500081',
        govtVerified: true,
        govtVerificationLink: 'ww..sdsd',
        accessCode: '',
      };

      const formData = new FormData();

      // Add company JSON as string
      formData.append('company', JSON.stringify(companyData));

      // Add logo file
      // formData.append("logoFiles", {
      //     uri: "file:///storage/emulated/0/Download/tree.webp", // <-- change to your local file path
      //     type: "image/webp",
      //     name: "tree.webp"
      // });

      const response = await fetch(
        'https://www.filmhookapps.com/api/companies/saveAuditionCompany',
        {
          method: 'POST',
          headers: {
            Authorization:
              'Bearer eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6InN1YmhvZGVlcDc5MEBnbWFpbC5jb20iLCJ1c2VyVHlwZSI6IlB1YmxpYyBVc2VyIiwiaWF0IjoxNzU3NTc3OTUyLCJleHAiOjE3NTc1NzkxNTJ9.vOPdqNqfiPd7dKEytycmwYxI5W_6ASo8HHYSr5FRiiOXX67guj3E_z6MVZfU7MF6poyTZXk3DqhG4hmDdmu_wA',
            'Content-Type': 'multipart/form-data',
          },
          body: formData,
        },
      );

      const result = await response.json();
      console.log('Response:', result);
    } catch (error) {
      console.error('Error uploading:', error);
    }
  };

  return (
    <View style={{ marginTop: 50 }}>
      <Button title="Upload Company" onPress={handleUpload} />
    </View>
  );
}
