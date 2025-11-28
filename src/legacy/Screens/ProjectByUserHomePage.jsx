import { StyleSheet, Text, View } from 'react-native';
import Profession from '../screens/profile/ProfileMain/Profession';
import { useRoute } from '@react-navigation/native';

const ProjectByUserHomePage = () => {
  const route = useRoute();

  return (
    <Profession
      userId={route.params.userId}
      isExpandable={false}
      defaultExpanded={true}
      showArrow={false}
    />
  );
};

export default ProjectByUserHomePage;

const styles = StyleSheet.create({});
