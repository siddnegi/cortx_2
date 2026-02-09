import { View, Text, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, ScrollView } from 'react-native';
import { Header } from '@/components/navigation/Header';
import { ChatInput } from '@/components/inputs/ChatInput';
import { ReferenceCard } from '@/components/cards/ReferenceCard';
import { UserMessage, AIMessage } from '@/components/chat';
import { QueryLoading } from '@/components/loading/QueryLoading';

export default function Chat() {
  const handleSend = (message: string) => {
    console.log('Message sent:', message);
    // TODO: Implement message sending logic
  };

  // Mock reference data for development
  const mockReference = {
    id: '1',
    title: 'The Impact of Machine Learning on Clinical Decision Support Systems in Healthcare',
    authors: 'Smith J, Johnson A, Williams R, Brown K, Richardson L, Kim S, Lee M, Davis T, Wilson P, Garcia E',
    journal: 'American Society of Clinical Oncology Journal',
    citations: 234,
    quartile: 'Q1',
    doi: '10.1038/s41591-023-02468-6',
    pub_date: '2023-08-15',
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
          <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
            <Text style={styles.subtext}>Chat interface will be implemented here. Below are the components with mock content that will be used for chat interface.</Text>
            
            {/* Temporary User Message for Development */}
            <View style={styles.messageSection}>
              <UserMessage 
                content="What are the latest treatment options for type 2 diabetes in patients with cardiovascular complications?"
                timestamp="10:30 AM"
              />
            </View>
            
            {/* Temporary AI Message for Development */}
            <View style={styles.messageSection}>
              <AIMessage 
                content="For patients with type 2 diabetes and cardiovascular complications, several evidence-based treatment options have emerged. SGLT2 inhibitors and GLP-1 receptor agonists have shown significant cardiovascular benefits. These medications not only help control blood glucose but also reduce the risk of major adverse cardiovascular events. Additionally, newer studies suggest that early combination therapy may provide better outcomes compared to stepwise approaches."
                timestamp="10:31 AM"
                references={[mockReference]}
              />
            </View>
          </ScrollView>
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
  },
  contentContainer: {
    padding: 24,
  },
  cardSection: {
    marginBottom: 24,
  },
  cardSpacing: {
    marginBottom: 12,
  },
  cardText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  cardSubtext: {
    fontSize: 14,
    color: '#666666',
  },
  placeholder: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtext: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
  },
  messageSection: {
    marginTop: 16,
  },
  referenceSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '400',
    color: '#000000',
    marginBottom: 12,
  },
  loadingSection: {
    marginBottom: 24,
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 8,
  },
});
