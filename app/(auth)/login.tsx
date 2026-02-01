import { View, Text, SafeAreaView } from 'react-native';
import { Header } from '@/components/navigation/Header';

export default function Login() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <Header />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Login Screen - UI components to be implemented</Text>
      </View>
    </SafeAreaView>
  );
}
