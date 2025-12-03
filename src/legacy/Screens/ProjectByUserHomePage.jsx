import { StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import Profession from '../../screens/profile/Profession';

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
