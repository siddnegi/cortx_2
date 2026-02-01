import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useState } from 'react';
import { EmailInput, TextInput, Dropdown, Checkbox, type DropdownOption } from '@/components/inputs';
import { PrimaryButton, TextButton } from '@/components/buttons';
import { Spacing, Typography, Colors } from '@/constants/theme';

export interface SignupFormData {
  email: string;
  fullName: string;
  specialty?: string;
  institution?: string;
  hearAboutUs?: string;
  attestLicensed: boolean;
  acceptTerms: boolean;
}

interface SignupFormProps {
  onSubmit: (data: SignupFormData) => void;
  onLoginPress: () => void;
  loading?: boolean;
}

const SPECIALTY_OPTIONS: DropdownOption[] = [
  { label: 'Anesthesiology', value: 'anesthesiology' },
  { label: 'Cardiology', value: 'cardiology' },
  { label: 'Dermatology', value: 'dermatology' },
  { label: 'Emergency Medicine', value: 'emergency_medicine' },
  { label: 'Endocrinology', value: 'endocrinology' },
  { label: 'Family Medicine', value: 'family_medicine' },
  { label: 'Gastroenterology', value: 'gastroenterology' },
  { label: 'General Surgery', value: 'general_surgery' },
  { label: 'Internal Medicine', value: 'internal_medicine' },
  { label: 'Neurology', value: 'neurology' },
  { label: 'Obstetrics & Gynecology', value: 'obgyn' },
  { label: 'Oncology', value: 'oncology' },
  { label: 'Ophthalmology', value: 'ophthalmology' },
  { label: 'Orthopedics', value: 'orthopedics' },
  { label: 'Pediatrics', value: 'pediatrics' },
  { label: 'Psychiatry', value: 'psychiatry' },
  { label: 'Radiology', value: 'radiology' },
  { label: 'Urology', value: 'urology' },
  { label: 'Other', value: 'other' },
];

const HEAR_ABOUT_US_OPTIONS: DropdownOption[] = [
  { label: 'From a colleague', value: 'colleague' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'Twitter/X', value: 'twitter' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Google Search', value: 'google' },
  { label: 'Conference/Event', value: 'conference' },
  { label: 'Medical Journal', value: 'journal' },
  { label: 'Other', value: 'other' },
];

export function SignupForm({ onSubmit, onLoginPress, loading = false }: SignupFormProps) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [institution, setInstitution] = useState('');
  const [hearAboutUs, setHearAboutUs] = useState('');
  const [attestLicensed, setAttestLicensed] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof SignupFormData | 'attestation' | 'terms', string>>>({});

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof SignupFormData | 'attestation' | 'terms', string>> = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (fullName.trim().length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!attestLicensed) {
      newErrors.attestation = 'You must attest that you are a licensed healthcare professional';
    }

    if (!acceptTerms) {
      newErrors.terms = 'You must accept the Terms of Service and Privacy Policy';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit({
        email: email.trim().toLowerCase(),
        fullName: fullName.trim(),
        specialty: specialty || undefined,
        institution: institution.trim() || undefined,
        hearAboutUs: hearAboutUs || undefined,
        attestLicensed,
        acceptTerms,
      });
    }
  };

  return (
    <ScrollView 
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Sign Up</Text>
      <Text style={styles.subtitle}>
        Create your account to get started
      </Text>

      <TextInput
        label="Full Name"
        placeholder="John Doe"
        value={fullName}
        onChangeText={(text) => {
          setFullName(text);
          setErrors({ ...errors, fullName: undefined });
        }}
        error={errors.fullName}
        editable={!loading}
        autoCapitalize="words"
      />

      <EmailInput
        label="Email"
        placeholder="your.email@example.com"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setErrors({ ...errors, email: undefined });
        }}
        error={errors.email}
        editable={!loading}
      />

      <Dropdown
        label="Specialty (Optional)"
        placeholder="Select your specialty"
        value={specialty}
        options={SPECIALTY_OPTIONS}
        onValueChange={setSpecialty}
        disabled={loading}
      />

      <TextInput
        label="Institution (Optional)"
        placeholder="e.g., Johns Hopkins Hospital"
        value={institution}
        onChangeText={setInstitution}
        editable={!loading}
        autoCapitalize="words"
      />

      <Dropdown
        label="How did you hear about us? (Optional)"
        placeholder="Select an option"
        value={hearAboutUs}
        options={HEAR_ABOUT_US_OPTIONS}
        onValueChange={setHearAboutUs}
        disabled={loading}
      />

      <View style={styles.checkboxSection}>
        <Checkbox
          label="I attest that I am a licensed healthcare professional and all information provided is true"
          checked={attestLicensed}
          onToggle={(checked) => {
            setAttestLicensed(checked);
            setErrors({ ...errors, attestation: undefined });
          }}
          error={errors.attestation}
          disabled={loading}
        />

        <Checkbox
          label="I have read and agree to the Terms of Service and Privacy Policy"
          checked={acceptTerms}
          onToggle={(checked) => {
            setAcceptTerms(checked);
            setErrors({ ...errors, terms: undefined });
          }}
          error={errors.terms}
          disabled={loading}
        />
      </View>

      <PrimaryButton
        title="Send OTP"
        onPress={handleSubmit}
        loading={loading}
        disabled={!email.trim() || !fullName.trim() || !attestLicensed || !acceptTerms || loading}
        fullWidth
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <TextButton
          title="Sign In"
          onPress={onLoginPress}
          disabled={loading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xxl,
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
  checkboxSection: {
    marginBottom: Spacing.lg,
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
