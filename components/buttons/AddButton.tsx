//add button for adding items, same UI as SendButton but with plus icon
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Spacing } from '@/constants/theme';

interface AddButtonProps {
  onPress: () => void;
  disabled?: boolean;
}

export function AddButton({ onPress, disabled = false }: AddButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Ionicons 
        name="add" 
        size={28} 
        color={disabled ? Colors.text.disabled : Colors.text.inverse} 
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabled: {
    backgroundColor: Colors.text.disabled,
  },
});
