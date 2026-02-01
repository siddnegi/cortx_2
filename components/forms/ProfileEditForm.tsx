import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useState } from 'react';
import { TextInput } from '@/components/inputs';
import { PrimaryButton, SecondaryButton } from '@/components/buttons';
import { Spacing, Typography, Colors } from '@/constants/theme';
import { User } from '@/types';

interface ProfileEditFormProps {
  user: User;
  onSubmit: (data: Partial<User>) => void;
  onCancel: () => void;
  loading?: boolean;
}

export function ProfileEditForm({ user, onSubmit, onCancel, loading = false }: ProfileEditFormProps) {
  const [fullName, setFullName] = useState(user.full_name);
  const [specialty, setSpecialty] = useState(user.specialty || '');
  const [institution, setInstitution] = useState(user.institution || '');
  const [yearsOfExperience, setYearsOfExperience] = useState(
    user.years_of_experience?.toString() || ''
  );
  const [country, setCountry] = useState(user.country || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (fullName.trim().length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters';
    }

    if (yearsOfExperience && isNaN(Number(yearsOfExperience))) {
      newErrors.yearsOfExperience = 'Please enter a valid number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      const updatedData: Partial<User> = {
        full_name: fullName.trim(),
        specialty: specialty.trim() || undefined,
        institution: institution.trim() || undefined,
        years_of_experience: yearsOfExperience ? Number(yearsOfExperience) : undefined,
        country: country.trim() || undefined,
      };

      onSubmit(updatedData);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Edit Profile</Text>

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

      <TextInput
        label="Email"
        value={user.email}
        editable={false}
        helperText="Email cannot be changed"
      />

      <TextInput
        label="Specialty"
        placeholder="e.g., Cardiology, Neurology"
        value={specialty}
        onChangeText={setSpecialty}
        editable={!loading}
        autoCapitalize="words"
      />

      <TextInput
        label="Institution"
        placeholder="e.g., Johns Hopkins Hospital"
        value={institution}
        onChangeText={setInstitution}
        editable={!loading}
        autoCapitalize="words"
      />

      <TextInput
        label="Years of Experience"
        placeholder="5"
        value={yearsOfExperience}
        onChangeText={(text) => {
          setYearsOfExperience(text);
          setErrors({ ...errors, yearsOfExperience: undefined });
        }}
        error={errors.yearsOfExperience}
        editable={!loading}
        keyboardType="number-pad"
      />

      <TextInput
        label="Country"
        placeholder="United States"
        value={country}
        onChangeText={setCountry}
        editable={!loading}
        autoCapitalize="words"
      />

      <View style={styles.buttonContainer}>
        <PrimaryButton
          title="Save Changes"
          onPress={handleSubmit}
          loading={loading}
          disabled={!fullName.trim() || loading}
          fullWidth
        />

        <SecondaryButton
          title="Cancel"
          onPress={onCancel}
          disabled={loading}
          fullWidth
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  title: {
    ...Typography.h1,
    marginBottom: Spacing.xl,
  },
  buttonContainer: {
    gap: Spacing.md,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
});
