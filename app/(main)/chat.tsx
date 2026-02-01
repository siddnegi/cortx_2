import { View, Text, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { Header } from '@/components/navigation/Header';
import { ChatInput } from '@/components/inputs/ChatInput';

export default function Chat() {
  const handleSend = (message: string) => {
    console.log('Message sent:', message);
    // TODO: Implement message sending logic
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header showMenu showProfile />
      
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.content}>
            <Text style={styles.placeholder}>Chat Screen</Text>
            <Text style={styles.subtext}>Chat interface will be implemented here</Text>
          </View>
        </TouchableWithoutFeedback>
        
        <ChatInput onSend={handleSend} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardView: {
    flex: 1,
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
