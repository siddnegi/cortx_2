
import { View, Text, SafeAreaView, StyleSheet, TouchableOpacity } from 'react-native';
import { Header } from '@/components/navigation/Header';

export default function Profile() {
  // Mock user data
  const user = {
    name: 'Siddharth Negi',
    email: 'siddharth.negi@email.com',
    specialty: 'Neurology',
    councilNumber: 'MCN123456',
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header showMenu />
      <View style={styles.content}>
        <View style={styles.profileBox}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{user.name}</Text>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user.email}</Text>
          <Text style={styles.label}>Specialty</Text>
          <Text style={styles.value}>{user.specialty}</Text>
          <Text style={styles.label}>Medical Council Number</Text>
          <Text style={styles.value}>{user.councilNumber}</Text>
        </View>
        <View style={styles.buttonBox}>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Privacy Policy</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Terms of Use</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.logoutButton]}>
            <Text style={[styles.buttonText, styles.logoutText]}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
  },
  profileBox: {
    width: '100%',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 24,
    marginTop: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    color: '#888',
    marginTop: 12,
  },
  value: {
    fontSize: 18,
    color: '#222',
    fontWeight: '600',
    marginBottom: 4,
  },
  buttonBox: {
    width: '100%',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  logoutButton: {
    backgroundColor: '#ffeaea',
  },
  logoutText: {
    color: '#d32f2f',
    fontWeight: '700',
  },
});
