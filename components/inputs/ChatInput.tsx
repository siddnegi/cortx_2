//Generic text input with label/error
import { View, TextInput as RNTextInput, Text, StyleSheet, TextInputProps } from 'react-native';
import { useState } from 'react';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';

interface ChatInputProps extends Omit<TextInputProps, 'multiline'> {
  onSend: (text: string) => void;
  maxHeight?: number;
}

export function ChatInput({ onSend, maxHeight = 120, ...props }: ChatInputProps) {
  const [text, setText] = useState('');
  const [height, setHeight] = useState(50);

  const handleSend = () => {
    if (text.trim()) {
      onSend(text.trim());
      setText('');
      setHeight(50);
    }
  };

  return (
    <View style={styles.container}>
      <RNTextInput
        style={[styles.input, { height: Math.min(height, maxHeight) }]}
        value={text}
        onChangeText={setText}
        multiline
        placeholder="Type your message..."
        placeholderTextColor={Colors.text.tertiary}
        onContentSizeChange={(e) => {
          setHeight(e.nativeEvent.contentSize.height + 16);
        }}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: Colors.border.primary,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: Colors.border.primary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    ...Typography.body,
    color: Colors.text.primary,
    backgroundColor: Colors.background.secondary,
  },
});
