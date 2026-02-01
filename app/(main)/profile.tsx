import { View, Text, SafeAreaView } from 'react-native';
import { Header } from '@/components/navigation/Header';

export default function Profile() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <Header showMenu />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Profile Screen - UI components to be implemented</Text>
      </View>
    </SafeAreaView>
  );
}
