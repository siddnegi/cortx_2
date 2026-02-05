//Generic text input with label/error
import { View, TextInput as RNTextInput, Text, StyleSheet, TextInputProps } from 'react-native';
import { useState } from 'react';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';
import { SendButton } from '@/components/buttons/SendButton';
import { AddButton } from '@/components/buttons/AddButton';

interface ChatInputProps extends Omit<TextInputProps, 'multiline'> {
  onSend: (text: string) => void;
  maxHeight?: number;
}

export function ChatInput({ onSend, maxHeight = 260, ...props }: ChatInputProps) {
  const [text, setText] = useState('');

  const handleSend = () => {
    if (text.trim()) {
      onSend(text.trim());
      setText('');
    }
  };

  const handleAdd = () => {
    // TODO: Implement add action (e.g., open attachment picker)
    console.log('Add button pressed');
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <AddButton onPress={handleAdd} />
        <RNTextInput
          style={[styles.input, { maxHeight }]}
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Ask any medical question..."
          placeholderTextColor={Colors.text.tertiary}
          {...props}
        />
        <SendButton onPress={handleSend} disabled={!text.trim()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.background.primary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: Colors.border.primary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    ...Typography.body,
    color: Colors.text.primary,
    backgroundColor: Colors.background.secondary,
  },
});
