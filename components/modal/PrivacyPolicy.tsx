import React from 'react';
import { Modal, View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '@/constants/theme';

interface PrivacyPolicyModalProps {
	visible: boolean;
	onClose: () => void;
}

export const PrivacyPolicyModal = ({ visible, onClose }: PrivacyPolicyModalProps) => {
	return (
		<Modal
			visible={visible}
			animationType="slide"
			presentationStyle="pageSheet"
			onRequestClose={onClose}
		>
			<SafeAreaView style={styles.container}>
				<View style={styles.header}>
					<Text style={styles.title}>Privacy Policy</Text>
					<TouchableOpacity onPress={onClose}>
						<Ionicons name="close" size={24} color={Colors.text.primary} />
					</TouchableOpacity>
				</View>
				<ScrollView style={styles.content}>
					<Text style={styles.text}>
						{`Last Updated: January 2025\n\n1. INTRODUCTION\n\nThis Privacy Policy explains how CortX (\"we,\" \"our,\" or \"us\") collects, uses, discloses, and protects your personal information when you use our Service.\n\n2. INFORMATION WE COLLECT\n\n2.1 Information You Provide:\n• Account information (name, email address, professional credentials)\n• Profile information (specialty, institution)\n• Usage data (queries, search history, interaction patterns)\n\n2.2 Automatically Collected Information:\n• Device information (type, operating system, unique identifiers)\n• Log data (IP address, access times, app features used)\n• Analytics data (session duration, feature usage patterns)\n\n3. HOW WE USE YOUR INFORMATION\n\nWe use collected information to:\n• Provide and improve the Service\n• Personalize your experience\n• Send important updates and notifications\n• Analyze usage patterns to enhance functionality\n• Ensure security and prevent fraud\n• Comply with legal obligations\n\n4. DATA SHARING AND DISCLOSURE\n\nWe do not sell your personal information. We may share data with:\n• Service providers who assist in operating the Service\n• Legal authorities when required by law\n• Third parties with your explicit consent\n\n5. DATA SECURITY\n\nWe implement industry-standard security measures to protect your information, including:\n• Encryption of data in transit and at rest\n• Regular security audits\n• Access controls and authentication measures\n• Secure data storage practices\n\n6. DATA RETENTION\n\nWe retain your personal information for as long as necessary to provide the Service and comply with legal obligations. You may request deletion of your account and associated data at any time.\n\n7. YOUR RIGHTS\n\nYou have the right to:\n• Access your personal information\n• Correct inaccurate data\n• Request deletion of your data\n• Object to certain data processing activities\n• Export your data in a portable format\n\n8. COOKIES AND TRACKING\n\nWe use cookies and similar technologies to enhance user experience, analyze usage patterns, and maintain session information. You can manage cookie preferences through your device settings.\n\n9. CHILDREN'S PRIVACY\n\nThe Service is not intended for users under 18 years of age. We do not knowingly collect information from children.\n\n10. INTERNATIONAL DATA TRANSFERS\n\nYour information may be transferred to and processed in countries other than your country of residence. We ensure appropriate safeguards are in place for such transfers.\n\n11. CHANGES TO THIS POLICY\n\nWe may update this Privacy Policy periodically. We will notify you of significant changes through the app or via email.\n\n12. CONTACT US\n\nFor questions or concerns about this Privacy Policy or our data practices, please contact us through:\n• Email: [support email]\n• In-app support channels\n\n13. GDPR & CCPA COMPLIANCE\n\nFor users in the European Union and California, additional rights and protections apply. Please contact us for specific information regarding these regulations.`}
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