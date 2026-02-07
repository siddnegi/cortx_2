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

// Small, subtle, underlined text button
export function SmallTextButton({ 
  title, 
  onPress, 
  disabled = false,
  color = Colors.text.secondary 
}: TextButtonProps) {
  const handlePress = () => {
    console.log('SmallTextButton pressed:', title);
    onPress();
  };

  return (
    <TouchableOpacity
      style={styles.smallButton}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.6}
    >
      <Text style={[styles.smallText, { color: disabled ? Colors.text.disabled : color }]}>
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
  smallButton: {
    paddingVertical: 1,
    paddingHorizontal: 1,
  },
  smallText: {
    fontSize: 10,
    lineHeight: 14,
    textDecorationLine: 'underline',
  },
});
