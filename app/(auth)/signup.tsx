import { View, Text, SafeAreaView } from 'react-native';
import { Header } from '@/components/navigation/Header';

export default function Signup() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <Header />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Signup Screen - UI components to be implemented</Text>
      </View>
    </SafeAreaView>
  );
}
