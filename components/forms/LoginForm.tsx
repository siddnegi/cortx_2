import { View, Text, StyleSheet } from 'react-native';
import { useState } from 'react';
import { EmailInput } from '@/components/inputs';
import { PrimaryButton, TextButton } from '@/components/buttons';
import { Spacing, Typography, Colors } from '@/constants/theme';

interface LoginFormProps {
  onSubmit: (email: string) => void;
  onSignupPress: () => void;
  loading?: boolean;
}

export function LoginForm({ onSubmit, onSignupPress, loading = false }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = () => {
    setError('');

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    onSubmit(email.trim().toLowerCase());
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign In</Text>
      <Text style={styles.subtitle}>
        Enter your email to receive a verification code
      </Text>

      <EmailInput
        placeholder="your.email@example.com"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setError('');
        }}
        error={error}
        editable={!loading}
      />

      <PrimaryButton
        title="Send OTP"
        onPress={handleSubmit}
        loading={loading}
        disabled={!email.trim() || loading}
        fullWidth
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don't have an account? </Text>
        <TextButton
          title="Sign Up"
          onPress={onSignupPress}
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
