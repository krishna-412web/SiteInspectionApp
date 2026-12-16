import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../services/Context/AuthContext';
import styles from './style';

function Home() {
  const { user } = useAuth();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <Text accessibilityRole="header" style={styles.heading}>
        Home
      </Text>
      <Text style={styles.name}>
        {user?.firstName} {user?.lastName}
      </Text>
    </SafeAreaView>
  );
}

export default Home;
