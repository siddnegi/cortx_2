//Answer feedback form for positive and negative feedback
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { TextInput } from '@/components/inputs/TextInput';
import { Checkbox } from '@/components/inputs/Checkbox';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { Toast } from '@/components/notifications/DefaultToast';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';

interface AnswerFeedbackFormProps {
  visible: boolean;
  onClose: () => void;
  feedbackType: 'positive' | 'negative';
  onSubmit: (data: FeedbackData) => void;
}

interface FeedbackData {
  selectedOptions: string[];
  additionalInfo: string;
}

const POSITIVE_OPTIONS = [
  'Accurate',
  'Actionable',
  'Complete answer',
  'Helpful references',
];

const NEGATIVE_OPTIONS = [
  'Inaccurate',
  'Insufficient details',
  'Did not answer the question',
  'Outdated information',
  'Missing important information',
];

export function AnswerFeedbackForm({ visible, onClose, feedbackType, onSubmit }: AnswerFeedbackFormProps) {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const options = feedbackType === 'positive' ? POSITIVE_OPTIONS : NEGATIVE_OPTIONS;

  const handleOptionToggle = (option: string) => {
    setSelectedOptions(prev =>
      prev.includes(option)
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const handleSubmit = () => {
    onSubmit({
      selectedOptions,
      additionalInfo,
    });
    // Reset form
    setSelectedOptions([]);
    setAdditionalInfo('');
    onClose();
    // Show success toast
    setToastVisible(true);
  };

  const handleClose = () => {
    // Reset form on close
    setSelectedOptions([]);
    setAdditionalInfo('');
    onClose();
  };

  return (
    <>
      <Modal
        visible={visible}
        animationType="fade"
        transparent={true}
        onRequestClose={handleClose}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Help us improve</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

              {/* Additional Information */}
              <View style={styles.textInputContainer}>
                <TextInput
                  label="Additional information (optional)"
                  value={additionalInfo}
                  onChangeText={setAdditionalInfo}
                  placeholder="Tell us more..."
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Checkboxes */}
              <View style={styles.optionsContainer}>
                {options.map((option) => (
                  <View key={option} style={styles.checkboxRow}>
                    <Checkbox
                      checked={selectedOptions.includes(option)}
                      onToggle={() => handleOptionToggle(option)}
                      label={option}
                    />
                  </View>
                ))}
              </View>

              {/* Submit Button */}
              <View style={styles.buttonContainer}>
                <PrimaryButton
                  title="Submit"
                  onPress={handleSubmit}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Success Toast */}
      <Toast
        visible={toastVisible}
        message="Feedback successfully recorded"
        duration={3000}
        onDismiss={() => setToastVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.ui.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalContainer: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius.lg,
    width: '100%',
    maxHeight: '70%',
    paddingBottom: Spacing.xl,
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
  closeButton: {
    padding: Spacing.xs,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  optionsContainer: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  checkboxRow: {
    marginBottom: Spacing.xs,
  },
  textInputContainer: {
    marginTop: Spacing.lg,
  },
  buttonContainer: {
    marginTop: Spacing.lg,
  },
});
