//User message bubble component
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';

interface UserMessageProps {
  content: string;
  timestamp?: string;
}

export function UserMessage({ content, timestamp }: UserMessageProps) {
  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <Text style={styles.content}>{content}</Text>
        {timestamp && (
          <Text style={styles.timestamp}>{timestamp}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginVertical: Spacing.sm,
  },
  bubble: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    maxWidth: '80%',
  },
  content: {
    ...Typography.body,
    color: Colors.text.inverse,
  },
  timestamp: {
    ...Typography.small,
    color: Colors.text.inverse,
    opacity: 0.7,
    marginTop: Spacing.xs,
    alignSelf: 'flex-end',
  },
});
