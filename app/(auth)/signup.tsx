import { SafeAreaView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Header } from '@/components/navigation/Header';
import { SignupForm, type SignupFormData } from '@/components/forms/SignupForm';
import { TermsModal } from '@/components/modal/Terms';
import { PrivacyPolicyModal } from '@/components/modal/PrivacyPolicy';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/constants/theme';

export default function Signup() {
  const router = useRouter();
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const handleSignup = async (data: SignupFormData) => {
    setLoading(true);
    try {
      await register(data.email, data.fullName);
      // Navigate to OTP screen after successful registration
      router.push('/(auth)/otp');
    } catch (error) {
      console.error('Signup error:', error);
      // TODO: Show error message to user
    } finally {
      setLoading(false);
    }
  };

  const handleLoginPress = () => {
    router.push('/(auth)/login');
  };

  const handleTermsPress = () => {
    console.log('Terms button clicked');
    setShowTermsModal(true);
  };

  const handlePrivacyPress = () => {
    console.log('Privacy button clicked');
    setShowPrivacyModal(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <SignupForm
          onSubmit={handleSignup}
          onLoginPress={handleLoginPress}
          onTermsPress={handleTermsPress}
          onPrivacyPress={handlePrivacyPress}
          loading={loading}
        />
      </KeyboardAvoidingView>

      <TermsModal
        visible={showTermsModal}
        onClose={() => setShowTermsModal(false)}
      />

      <PrivacyPolicyModal
        visible={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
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
