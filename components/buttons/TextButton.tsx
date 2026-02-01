//text only button
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Colors, Typography } from '@/constants/theme';

interface TextButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
}

export function TextButton({ 
  title, 
  onPress, 
  disabled = false,
  color = Colors.primary 
}: TextButtonProps) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.6}
    >
      <Text style={[styles.text, { color: disabled ? Colors.text.disabled : color }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  text: {
    ...Typography.button,
  },
});
