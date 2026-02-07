//first screen the user sees when he downloads the app for the first time
import { View, Text, SafeAreaView, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Header } from '@/components/navigation/Header';
import { PrimaryButton, SecondaryButton } from '@/components/buttons';
import { Colors, Spacing, Typography } from '@/constants/theme';

export default function Landing() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <View style={styles.content}>
        <View style={styles.heroSection}>
          <Text style={styles.logo}>CortX</Text>
          <Text style={styles.description}>
            AI-powered medical infromation platform that synthesizes the most trusted peer-reviewed
            evidence instantly. Make informed clinical decisions with confidence.
          </Text>

          <View style={styles.actions}>
            <PrimaryButton
              title="New User ? Register Here"
              onPress={() => router.push('/(auth)/signup')}
              fullWidth
            />
            <SecondaryButton
              title="Already Registered ? Sign In here"
              onPress={() => router.push('/(auth)/login')}
              fullWidth
            />
          </View>
        </View>

        <Text style={styles.description}>
          For licensed healthcare professionals only
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'space-between',
    paddingBottom: Spacing.xl,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: Spacing.xxl,
  },
  logo: {
    fontSize: 40,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: Spacing.md,
  },
  tagline: {
    ...Typography.h2,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: Colors.text.secondary,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.xl,
  },
  actions: {
    gap: Spacing.md,
    width: '100%',
  },
  footer: {
    ...Typography.small,
    textAlign: 'center',
    color: Colors.text.tertiary,
    marginTop: Spacing.md,
  },
});
