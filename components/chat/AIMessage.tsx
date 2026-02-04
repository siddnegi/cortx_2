//AI message bubble component
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';
import { Reference } from '@/types';
import { ReferenceCard } from '@/components/cards/ReferenceCard';

interface AIMessageProps {
  content: string;
  timestamp?: string;
  references?: Reference[];
}

export function AIMessage({ content, timestamp, references }: AIMessageProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.content}>{content}</Text>
      
      {/* References Section */}
      {references && references.length > 0 && (
        <View style={styles.referencesSection}>
          <View style={styles.referencesTitleContainer}>
            <Ionicons name="book-outline" size={16} color="Primary" />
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
