import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useState } from 'react';
import { EmailInput, TextInput, Dropdown, Checkbox, type DropdownOption } from '@/components/inputs';
import { PrimaryButton, TextButton } from '@/components/buttons';
import { Spacing, Typography, Colors } from '@/constants/theme';

export interface SignupFormData {
  email: string;
  fullName: string;
  specialty: string;
  medicalCouncilNumber: string;
  hearAboutUs: string;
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
  { label: 'From a physician friend / colleague', value: 'colleague' },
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
  const [medicalCouncilNumber, setMedicalCouncilNumber] = useState('');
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

    if (!specialty) {
      newErrors.specialty = 'Specialty is required';
    }

    if (!medicalCouncilNumber.trim()) {
      newErrors.medicalCouncilNumber = 'Medical Council Number is required';
    }

    if (!hearAboutUs) {
      newErrors.hearAboutUs = 'Please let us know how you heard about us';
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
        specialty: specialty,
        medicalCouncilNumber: medicalCouncilNumber.trim(),
        hearAboutUs: hearAboutUs,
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
        label="Specialty"
        placeholder="Select your specialty"
        value={specialty}
        options={SPECIALTY_OPTIONS}
        onValueChange={(value) => {
          setSpecialty(value);
          setErrors({ ...errors, specialty: undefined });
        }}
        error={errors.specialty}
        disabled={loading}
      />

      <View style={styles.warningBox}>
        <Text style={styles.warningText}>
          CortX is exclusive and free for licensed healthcare professionals (HCPs). You can start using CortX after signup, meanwhile we verify your credentials in the background.
        </Text>
      </View>

      <TextInput
        label="Medical Council Number"
        placeholder="e.g., DMC-123456"
        value={medicalCouncilNumber}
        onChangeText={(text) => {
          setMedicalCouncilNumber(text);
          setErrors({ ...errors, medicalCouncilNumber: undefined });
        }}
        error={errors.medicalCouncilNumber}
        editable={!loading}
        autoCapitalize="characters"
      />

      <Dropdown
        label="How did you hear about us?"
        placeholder="Select an option"
        value={hearAboutUs}
        options={HEAR_ABOUT_US_OPTIONS}
        onValueChange={(value) => {
          setHearAboutUs(value);
          setErrors({ ...errors, hearAboutUs: undefined });
        }}
        error={errors.hearAboutUs}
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
        disabled={!email.trim() || !fullName.trim() || !specialty || !medicalCouncilNumber.trim() || !hearAboutUs || !attestLicensed || !acceptTerms || loading}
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
  warningBox: {
    backgroundColor: Colors.background.secondary,
    borderLeftWidth: 3,
    borderLeftColor: Colors.status.warning,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderRadius: 4,
  },
  warningText: {
    fontSize: 12,
    lineHeight: 18,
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
