//input component specefically for OTP entry
import { View, TextInput as RNTextInput, Text, StyleSheet, TextInputProps } from 'react-native';
import { useRef, useState } from 'react';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';

interface OTPInputProps extends Omit<TextInputProps, 'keyboardType' | 'maxLength'> {
  length?: number;
  error?: string;
  onComplete?: (otp: string) => void;
}

export function OTPInput({ length = 6, error, onComplete, ...props }: OTPInputProps) {
  const [otp, setOTP] = useState('');

  const handleChange = (text: string) => {
    // Only allow numbers
    const cleaned = text.replace(/[^0-9]/g, '');
    setOTP(cleaned);
    
    if (cleaned.length === length && onComplete) {
      onComplete(cleaned);
    }
  };

  return (
    <View style={styles.container}>
      <RNTextInput
        style={[styles.input, error && styles.inputError]}
        value={otp}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={length}
        autoFocus
        textAlign="center"
        placeholderTextColor={Colors.text.tertiary}
        {...props}
      />
      
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  input: {
    height: 60,
    borderWidth: 1,
    borderColor: Colors.border.primary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: 8,
    color: Colors.text.primary,
    backgroundColor: Colors.background.primary,
  },
  inputError: {
    borderColor: Colors.status.error,
  },
  errorText: {
    ...Typography.small,
    color: Colors.status.error,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});
