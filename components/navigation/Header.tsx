import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';

interface HeaderProps {
  showMenu?: boolean;
  showProfile?: boolean;
}

export function Header({ showMenu = false, showProfile = false }: HeaderProps) {
  const router = useRouter();
  const navigation = useNavigation();

  const handleMenuPress = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const handleProfilePress = () => {
    router.push('/(main)/profile');
  };

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        {showMenu && (
          <TouchableOpacity onPress={handleMenuPress} style={styles.iconButton}>
            <Ionicons name="menu" size={24} color="#000000" />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.logo}>CortX</Text>

      <View style={styles.rightSection}>
        {showProfile && (
          <TouchableOpacity onPress={handleProfilePress} style={styles.iconButton}>
            <Ionicons name="person-circle-outline" size={24} color="#000000" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  leftSection: {
    width: 40,
    alignItems: 'flex-start',
  },
  rightSection: {
    width: 40,
    alignItems: 'flex-end',
  },
  logo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    letterSpacing: 0.5,
  },
  iconButton: {
    padding: 4,
  },
});
