//AI message bubble component
import { View, Text, StyleSheet } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';
import { Reference } from '@/types';
import { ReferenceCard } from '@/components/cards/ReferenceCard';
import { IconButton } from '@/components/buttons/IconButton';
import { AnswerFeedbackForm } from '@/components/forms/AnswerFeedbackForm';

interface AIMessageProps {
  content: string;
  timestamp?: string;
  references?: Reference[];
}

export function AIMessage({ content, timestamp, references }: AIMessageProps) {
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);
  const [feedbackType, setFeedbackType] = useState<'positive' | 'negative'>('positive');

  const handleThumbsUp = () => {
    setFeedbackType('positive');
    setFeedbackModalVisible(true);
  };

  const handleThumbsDown = () => {
    setFeedbackType('negative');
    setFeedbackModalVisible(true);
  };

  const handleFeedbackSubmit = (data: { selectedOptions: string[]; additionalInfo: string }) => {
    // TODO: Send feedback to backend
    console.log('Feedback submitted:', { type: feedbackType, ...data });
  };

  const handleCopy = () => {
    //TODO: Copy content to clipboard
    console.log ('Copy button pressed');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.content}>{content}</Text>
      
      {/* Feedback & Copy Buttons */}
      <View style={styles.feedbackContainer}>
        <IconButton 
          icon="thumbs-up-sharp" 
          onPress={handleThumbsUp}
          size={16}
          color={Colors.text.secondary}
        />
        <IconButton 
          icon="thumbs-down-sharp" 
          onPress={handleThumbsDown}
          size={16}
          color={Colors.text.secondary}
        />
        <IconButton 
          icon="copy-outline" 
          onPress={handleCopy}
          size={16}
          color={Colors.text.secondary}
        />
      </View>
      
      {/* References Section */}
      {references && references.length > 0 && (
        <View style={styles.referencesSection}>
          <View style={styles.referencesTitleContainer}>
            <Ionicons name="book-outline" size={16} color={Colors.primary} />
            <Text style={styles.referencesTitle}>References:</Text>
          </View>
          {references.map((reference, index) => (
            <ReferenceCard 
              key={reference.id} 
              reference={reference} 
              index={index + 1} 
            />
          ))}
        </View>
      )}

      {/* Feedback Form Modal */}
      <AnswerFeedbackForm
        visible={feedbackModalVisible}
        onClose={() => setFeedbackModalVisible(false)}
        feedbackType={feedbackType}
        onSubmit={handleFeedbackSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.sm,
  },
  content: {
    ...Typography.body,
    color: Colors.text.primary,
  },
  feedbackContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.md,
  },
  timestamp: {
    ...Typography.small,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
    alignSelf: 'flex-end',
  },
  referencesSection: {
    marginTop: Spacing.lg,
  },
  referencesTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 8,
  },
  referencesTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: 'Primary',
  },
});
