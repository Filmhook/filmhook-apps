import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import privateAPI from '../../../api/privateAPI';

const YourComponent = () => {
  const [platformData, setPlatformData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const resp = await privateAPI.post(`industryUser/getIndustryUserPermanentDetails?userId=269`);
      const response = resp.data;

      const modifiedData = response.map(item => ({
        platformName: item.platformName,
        industries: item.industries.map(industry => ({
          industryName: industry.industryName,
          imageURL: `data:image/jpeg;base64,${industry.image}`, // Decode base64 to image URL
        })),
        professions: item.professions.map(profession => ({
          professionName: profession.professionName,
          subProfessions: profession.subProfessionNames || [],
          imageURL: `data:image/jpeg;base64,${profession.image}`, // Decode base64 to image URL
        })),
        filmCount: item.filmCount,
        netWorth: item.netWorth,
        dailySalary: item.dailySalary,
        platformPermanentId: item.platformPermanentId,
        platformImageURL: `data:image/jpeg;base64,${item.platformImage}`, // Decode base64 to image URL
      }));

      setPlatformData(modifiedData);
      setLoading(false);
    } catch (error) {
      console.log('Error fetching data:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []); // Fetch data on component mount

  if (loading) {
    return (
      <View>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View>
      {platformData.map((platform, index) => (
        <View key={index}>
          <Text>{platform.platformName}</Text>
          <Image
            source={{ uri: platform.platformImageURL }}
            style={{ width: 20, height: 20 }}
            resizeMode="stretch"
          />
          <Text>Industries:</Text>
          <View>
            {platform.industries.map((industry, index) => (
              <View key={index}>
                <Image
                  source={{ uri: industry.imageURL }}
                  style={{ width: 20, height: 20 }}
                  resizeMode="stretch"
                />
                <Text>{industry.industryName}</Text>
              </View>
            ))}
          </View>
          <Text>Professions:</Text>
          <View>
            {platform.professions.map((profession, index) => (
              <View key={index}>
                <Image
                  source={{ uri: profession.imageURL }}
                  style={{ width: 20, height: 20 }}
                  resizeMode="stretch"
                />
                <Text>{profession.professionName}</Text>
              </View>
            ))}
          </View>
          <Text>Film Count: {platform.filmCount}</Text>
          <Text>Net Worth: {platform.netWorth}</Text>
          <Text>Daily Salary: {platform.dailySalary}</Text>
        </View>
      ))}
    </View>
  );
};

export default YourComponent;
