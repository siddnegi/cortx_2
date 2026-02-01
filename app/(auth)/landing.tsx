import { View, Text, SafeAreaView } from 'react-native';
import { Header } from '@/components/navigation/Header';

export default function Landing() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <Header />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Landing Screen - UI components to be implemented</Text>
      </View>
    </SafeAreaView>
  );
}
