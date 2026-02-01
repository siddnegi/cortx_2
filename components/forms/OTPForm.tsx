import { View, Text, StyleSheet } from 'react-native';
import { useState } from 'react';
import { OTPInput } from '@/components/inputs';
import { PrimaryButton, TextButton } from '@/components/buttons';
import { Spacing, Typography, Colors } from '@/constants/theme';

interface OTPFormProps {
  email: string;
  onSubmit: (otp: string) => void;
  onResend: () => void;
  loading?: boolean;
}

export function OTPForm({ email, onSubmit, onResend, loading = false }: OTPFormProps) {
  const [otp, setOTP] = useState('');
  const [error, setError] = useState('');

  const handleOTPChange = (value: string) => {
    setOTP(value);
    setError('');
  };

  const handleSubmit = () => {
    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    onSubmit(otp);
  };

  const handleOTPComplete = (completedOTP: string) => {
    onSubmit(completedOTP);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify OTP</Text>
      <Text style={styles.subtitle}>
        Enter the 6-digit code sent to{'\n'}
        <Text style={styles.email}>{email}</Text>
      </Text>

      <OTPInput
        placeholder="000000"
        value={otp}
        onChangeText={handleOTPChange}
        onComplete={handleOTPComplete}
        error={error}
        editable={!loading}
      />

      <PrimaryButton
        title={loading ? 'Verifying...' : 'Verify'}
        onPress={handleSubmit}
        loading={loading}
        disabled={otp.length !== 6 || loading}
        fullWidth
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Didn't receive the code? </Text>
        <TextButton
          title="Resend"
          onPress={onResend}
          disabled={loading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl,
  },
  title: {
    ...Typography.h1,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.xl,
    lineHeight: 24,
  },
  email: {
    fontWeight: '600',
    color: Colors.text.primary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  footerText: {
    ...Typography.body,
    color: Colors.text.secondary,
  },
});
