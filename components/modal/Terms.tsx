
import React from 'react';
import { Modal, View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '@/constants/theme';

interface TermsModalProps {
	visible: boolean;
	onClose: () => void;
}

export const TermsModal = ({ visible, onClose }: TermsModalProps) => {
	return (
		<Modal
			visible={visible}
			animationType="slide"
			presentationStyle="pageSheet"
			onRequestClose={onClose}
		>
			<SafeAreaView style={styles.container}>
				<View style={styles.header}>
					<Text style={styles.title}>Terms of Service</Text>
					<TouchableOpacity onPress={onClose}>
						<Ionicons name="close" size={24} color={Colors.text.primary} />
					</TouchableOpacity>
				</View>
				<ScrollView style={styles.content}>
					<Text style={styles.text}>
						{`Last Updated: January 2025\n\n1. ACCEPTANCE OF TERMS\n\nBy accessing or using CortX (\"the Service\"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.\n\n2. DESCRIPTION OF SERVICE\n\nCortX is an AI-powered clinical decision support tool designed to assist healthcare professionals by providing accurate and timely information from peer-reviewed sources. The Service is intended for informational purposes only and should not replace professional medical judgment.\n\n3. USER RESPONSIBILITIES\n\nYou agree to:\n• Provide accurate and complete information during registration\n• Maintain the confidentiality of your account credentials\n• Use the Service only for lawful purposes\n• Not misrepresent your professional qualifications\n• Verify all information before making clinical decisions\n\n4. MEDICAL DISCLAIMER\n\nCortX is NOT a substitute for professional medical advice, diagnosis, or treatment. The information provided through the Service is for educational and informational purposes only. Always seek the advice of qualified health providers with any questions you may have regarding medical conditions.\n\n5. INTELLECTUAL PROPERTY\n\nAll content, features, and functionality of the Service are owned by CortX and are protected by international copyright, trademark, and other intellectual property laws.\n\n6. PRIVACY AND DATA PROTECTION\n\nYour use of the Service is also governed by our Privacy Policy. We are committed to protecting your personal information and complying with applicable data protection regulations.\n\n7. LIMITATION OF LIABILITY\n\nTo the maximum extent permitted by law, CortX shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the Service.\n\n8. MODIFICATIONS TO TERMS\n\nWe reserve the right to modify these Terms of Service at any time. Continued use of the Service after changes constitutes acceptance of the modified terms.\n\n9. TERMINATION\n\nWe may terminate or suspend your account and access to the Service at our discretion, without prior notice, for conduct that we believe violates these Terms or is harmful to other users.\n\n10. GOVERNING LAW\n\nThese Terms shall be governed by and construed in accordance with applicable laws, without regard to conflict of law principles.\n\n11. CONTACT INFORMATION\n\nFor questions about these Terms of Service, please contact us through the app's support channels.`}
					</Text>
				</ScrollView>
			</SafeAreaView>
		</Modal>
	);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.primary,
  },
  title: {
    ...Typography.h3,
    color: Colors.text.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  text: {
    ...Typography.body,
    color: Colors.text.secondary,
    marginBottom: Spacing.lg,
  },
});
