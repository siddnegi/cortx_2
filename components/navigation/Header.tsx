import { View, Text, StyleSheet, TouchableOpacity, Platform, Modal, Animated } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '@/contexts/AuthContext';
import { SidePanel } from './SidePanel';

interface HeaderProps {
  showMenu?: boolean;
  showProfile?: boolean;
}

export function Header({ showMenu = false, showProfile = false }: HeaderProps) {
  const router = useRouter();
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  const [sidePanelVisible, setSidePanelVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-300)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (sidePanelVisible) {
      setModalVisible(true);
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -300,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start(() => {
        setModalVisible(false);
      });
    }
  }, [sidePanelVisible]);

  const handleMenuPress = () => {
    setSidePanelVisible(true);
  };

  const handleProfilePress = () => {
    router.push('/(main)/profile');
    setSidePanelVisible(false);
  };

  const handleNewSessionPress = () => {
    // TODO: Start a new session/chat
    console.log('New session pressed');
    setSidePanelVisible(false);
  };

  const handleSettingsPress = () => {
    router.push('/(main)/settings');
    setSidePanelVisible(false);
  };

  const handleLogoutPress = () => {
    logout();
    setSidePanelVisible(false);
  };

  const handleClosePanel = () => {
    setSidePanelVisible(false);
  };

  const handleLogoPress = () => {
    if (user) {
      router.push('/(main)/chat');
    } else {
      router.push('/(auth)/landing');
    }
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.leftSection}>
          {showMenu && (
            <TouchableOpacity onPress={handleMenuPress} style={styles.iconButton}>
              <Ionicons name="menu" size={24} color="#000000" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity onPress={handleLogoPress} activeOpacity={0.7}>
          <Text style={styles.logo}>CortX</Text>
        </TouchableOpacity>

        <View style={styles.rightSection}>
          {showProfile && (
            <TouchableOpacity onPress={logout} style={styles.iconButton}>
              <Ionicons name="log-out-outline" size={24} color="#000000" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Side Panel Modal */}
      <Modal
        visible={modalVisible}
        animationType="none"
        transparent={true}
        onRequestClose={handleClosePanel}
      >
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <Animated.View 
            style={[
              styles.sidePanelContainer,
              {
                transform: [{ translateX: slideAnim }]
              }
            ]}
          >
            <SidePanel
              userName={user?.fullName}
              userSpecialty="Neurology"
              onProfilePress={handleProfilePress}
              onNewSessionPress={handleNewSessionPress}
              onClose={handleClosePanel}
            />
          </Animated.View>
          <TouchableOpacity
            style={styles.overlayTouchable}
            activeOpacity={1}
            onPress={handleClosePanel}
          />
        </Animated.View>
      </Modal>
    </>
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
        shadowRadius: 0,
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
    fontWeight: '600',
    color: '#000000',
    letterSpacing: 0.5,
  },
  iconButton: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flexDirection: 'row',
  },
  overlayTouchable: {
    flex: 1,
  },
  sidePanelContainer: {
    width: '80%',
    height: '100%',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
});
