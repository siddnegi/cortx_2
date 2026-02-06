//otp screen, common for both signup and login
import { SafeAreaView, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Header } from '@/components/navigation/Header';
import { OTPForm } from '@/components/forms/OTPForm';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/constants/theme';

export default function OTP() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { verifyOTP, sendOTP } = useAuth();
  const [loading, setLoading] = useState(false);

  // Redirect to login if email is missing
  useEffect(() => {
    if (!email) {
      Alert.alert('Error', 'Email not found. Please login again.');
      router.replace('/(auth)/login');
    }
  }, [email, router]);

  const handleVerifyOTP = async (otp: string) => {
    if (!email) return;
    
    setLoading(true);
    try {
      await verifyOTP(email, otp);
      // Navigate to main app after successful OTP verification
      router.replace('/(main)/chat');
    } catch (error) {
      console.error('OTP verification error:', error);
      Alert.alert(
        'Verification Failed',
        'Invalid OTP. Please check your code and try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!email) return;
    
    try {
      await sendOTP(email);
      Alert.alert(
        'OTP Sent',
        `A new verification code has been sent to ${email}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Resend OTP error:', error);
      Alert.alert(
        'Resend Failed',
        'Could not resend OTP. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  // Don't render if email is missing
  if (!email) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <OTPForm
          email={email} // <-- Add this line
          onSubmit={handleVerifyOTP}
          onResend={handleResendOTP}
          loading={loading}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  keyboardAvoid: {
    flex: 1,
  },
});
