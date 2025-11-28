import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { Text } from 'react-native';

const BiographyContext = createContext();

export function useBiography() {
  return useContext(BiographyContext);
}

export function BiographyProvider({ children }) {
  const [biography, setBiography] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token =
    'eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyTmFtZSI6Im1kZGluZXNoMTA4QGdtYWlsLmNvbSIsInVzZXJUeXBlIjoiSW5kdXN0cnkgVXNlciIsImlhdCI6MTcyMzcwNTQ4MiwiZXhwIjoxNzIzNzA2NjgyfQ.vOxMpCIsXPAQy5eGXQig8Dc4RJHE4ND0MzHVWXa_DONT8XghcRIcQajotaK9oHr3AWCH3uYP7YNJ7Ks1QFs00g'; // Replace this with your actual Bearer token
  const userId = 3; // Replace this with the actual userId if dynamic

  const fetchBiography = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `https://filmhookapps.com/user/getUserByUserId?userId=${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = response.data.data;
      setBiography({
        userId: data.userId,
        name: data.name,
        dob: data.dob,
        age: data.age,
        gender: data.gender,
        livingPlace: data.livingPlace,
        birthplace: data.birthPlace,
        // Map other fields as needed
      });
    } catch (error) {
      console.error('Error fetching biography data:', error);
      setError('Failed to fetch data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBiography();
  }, []);

  // Function to update biography
  const updateBiography = async updatedBiography => {
    console.log('userId:', updatedBiography.userId);
    console.log('birthPlace', updatedBiography.birthplace);
    try {
      const response = await axios.put(
        'https://filmhook.annularprojects.com/filmhook-0.1/user/updateBiographyDetails',
        {
          userId: updatedBiography.userId,
          dob: updatedBiography.dob,
          gender: updatedBiography.gender,
          livingPlace: updatedBiography.livingPlace,
          birthPlace: updatedBiography.birthplace,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.status === 1) {
        // Refresh the biography data after a successful update
        await fetchBiography();
        console.log('Biography updated successfully');
      } else {
        console.error('Error updating biography:', response.data.message);
      }
    } catch (error) {
      console.error('Error updating biography:', error);
    }
  };

  if (loading) {
    return <Text>Loading...</Text>;
  }

  if (error) {
    return <Text>{error}</Text>;
  }

  return (
    <BiographyContext.Provider value={{ biography, updateBiography }}>
      {children}
    </BiographyContext.Provider>
  );
}
