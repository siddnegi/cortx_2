import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/theme';

interface SidePanelProps {
  userName?: string;
  userSpecialty?: string;
  onProfilePress?: () => void;
  onNewSessionPress?: () => void;
  onClose?: () => void;
}

// Mock data for recent sessions
const RECENT_SESSIONS = [
  { id: 1, title: 'What is the evidence for radiation vs che...', date: '29 Jan', messages: 2 },
  { id: 2, title: 'Sinus rhythm left ventricular hyper top hu...', date: '29 Jan', messages: 2 },
  { id: 3, title: "Patient says worst headache of his life, yo...", date: '29 Jan', messages: 2 },
  { id: 4, title: 'Evaluate drug interactions for a patient tak...', date: '29 Jan', messages: 2 },
  { id: 5, title: 'Adjust the dose intavenus neropenum 1g i...', date: '29 Jan', messages: 2 },
  { id: 6, title: 'Chest pain in a 25 year old with normal ecg', date: '29 Jan', messages: 2 },
  { id: 7, title: '50 year old male with acute Chest pain ec...', date: '29 Jan', messages: 2 },
  { id: 8, title: 'Plan for metastatic her2neu positive breas...', date: '29 Jan', messages: 2 },
  { id: 9, title: 'management of hypertension in patients ...', date: '29 Jan', messages: 2 },
  { id: 10, title: 'Hyponatremia in CLD', date: '29 Jan', messages: 2 },
];

export function SidePanel({
  userName = 'Siddharth Negi', //needs to be user specefic, to be fetched from database
  userSpecialty = 'Neurology',
  onProfilePress,
  onNewSessionPress,
  onClose,
}: SidePanelProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <View style={styles.container}>
      {/* New Session Button */}
      <View style={styles.newSessionContainer}>
        <PrimaryButton
          title="New Session"
          onPress={onNewSessionPress}
          icon="add"
        />
      </View>

      {/* Recent Sessions */}
      <View style={styles.recentSessionsHeader}>
        <Text style={styles.recentSessionsTitle}>RECENT SESSIONS</Text>
      </View>

      <ScrollView style={styles.sessionsList} showsVerticalScrollIndicator={false}>
        {RECENT_SESSIONS.map((session) => (
          <TouchableOpacity key={session.id} style={styles.sessionItem}>
            <Text style={styles.sessionTitle} numberOfLines={1}>
              {session.title}
            </Text>
            <Text style={styles.sessionMeta}>
              {session.date} | {session.messages} questions
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* User Profile */}
      <TouchableOpacity style={styles.userProfile} onPress={onProfilePress}>
        <View style={styles.userAvatar}>
          <Text style={styles.userInitials}>{getInitials(userName)}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{userName}</Text>
          <Text style={styles.userSpecialty}>{userSpecialty}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.text.tertiary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
    paddingTop: 68,
  },
  newSessionContainer: {
    paddingHorizontal: Spacing.lg,
  },
  recentSessionsHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.sm,
  },
  recentSessionsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text.tertiary,
    letterSpacing: 0.5,
  },
  sessionsList: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  sessionItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.secondary,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: '400',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  sessionMeta: {
    fontSize: 12,
    color: Colors.text.tertiary,
  },
  userProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border.secondary,
    gap: Spacing.sm,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.background.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInitials: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text.primary,
    marginBottom: 2,
  },
  userSpecialty: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
});
