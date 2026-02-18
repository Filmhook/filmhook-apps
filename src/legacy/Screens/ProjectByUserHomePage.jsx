import { useRoute } from '@react-navigation/native';
import { View } from '../../components/themed';
import Profession from '../../screens/profile/Profession';
import globals from '../../styles/globalStyles';

const ProjectByUserHomePage = () => {
  const route = useRoute();

  return (
    <View style={[globals.flex_1, globals.p_10]} >
      <Profession
        userId={route.params.userId}
        isExpandable={false}
        defaultExpanded={true}
        showArrow={false}
      />
    </View>
  );
};

export default ProjectByUserHomePage;
