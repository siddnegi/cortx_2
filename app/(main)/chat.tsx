import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { Header } from '@/components/navigation/Header';

export default function Chat() {
  return (
    <SafeAreaView style={styles.container}>
      <Header showMenu showProfile />
      
      <View style={styles.content}>
        <Text style={styles.placeholder}>Chat Screen</Text>
        <Text style={styles.subtext}>Chat interface will be implemented here</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  placeholder: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  subtext: {
    fontSize: 16,
    color: '#666666',
  },
});
