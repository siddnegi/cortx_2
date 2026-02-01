//input component for email addresses with validation and icon
import { View, TextInput as RNTextInput, Text, StyleSheet, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';

interface EmailInputProps extends Omit<TextInputProps, 'keyboardType' | 'autoCapitalize' | 'autoComplete'> {
  label?: string;
  error?: string;
}

export function EmailInput({ label, error, ...props }: EmailInputProps) {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={[styles.inputContainer, error && styles.inputContainerError]}>
        <Ionicons 
          name="mail-outline" 
          size={20} 
          color={error ? Colors.status.error : Colors.text.secondary} 
          style={styles.icon}
        />
        <RNTextInput
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          placeholderTextColor={Colors.text.tertiary}
          {...props}
        />
      </View>
      
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderWidth: 1,
    borderColor: Colors.border.primary,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background.primary,
  },
  inputContainerError: {
    borderColor: Colors.status.error,
  },
  icon: {
    marginLeft: Spacing.md,
  },
  input: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    ...Typography.body,
    color: Colors.text.primary,
  },
  errorText: {
    ...Typography.small,
    color: Colors.status.error,
    marginTop: Spacing.xs,
  },
});
