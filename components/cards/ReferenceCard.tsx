//Card component for displaying reference details
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { Reference } from '@/types';
import { Colors, Typography, BorderRadius, Spacing, Shadows } from '@/constants/theme';
import { Card } from './Card';

interface ReferenceCardProps {
  reference: Reference;
  index: number;
}

export function ReferenceCard({ reference, index }: ReferenceCardProps) {
  const handleDOIPress = async () => {
    if (reference.doi) {
      await WebBrowser.openBrowserAsync(`https://doi.org/${reference.doi}`);
    }
  };

  return (
    <Card variant="outlined" style={styles.card}>
      {/* Index Number */}
      <View style={styles.indexBadge}>
        <Text style={styles.indexText}>[{index}]</Text>
      </View>

      {/* Title */}
      <Text style={styles.title} numberOfLines={2}>
        {reference.title}
      </Text>

      {/* Authors */}
      <Text style={styles.authors} numberOfLines={1}>
        {reference.authors}
      </Text>

      {/* Journal Info */}
      <View style={styles.metaContainer}>
        <Text style={styles.journal}>{reference.journal}</Text>
        {reference.pub_date && (
          <Text style={styles.date}> • {reference.pub_date}</Text>
        )}
      </View>

      {/* Metrics */}
      <View style={styles.metricsContainer}>
        {reference.citations !== undefined && (
          <View style={styles.metric}>
            <Ionicons name="document-text-outline" size={14} color={Colors.text.secondary} />
            <Text style={styles.metricText}>{reference.citations} citations</Text>
          </View>
        )}
        
        {reference.quartile && (
          <View style={styles.metric}>
            <Ionicons name="bar-chart-outline" size={14} color={Colors.text.secondary} />
            <Text style={styles.metricText}>{reference.quartile}</Text>
          </View>
        )}
      </View>

      {/* DOI Link */}
      {reference.doi && (
        <TouchableOpacity style={styles.doiButton} onPress={handleDOIPress}>
          <Ionicons name="link-outline" size={16} color={Colors.accent} />
          <Text style={styles.doiText}>View Paper</Text>
        </TouchableOpacity>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: Spacing.sm,
  },
  indexBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.background.secondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  indexText: {
    ...Typography.caption,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  title: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  authors: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  journal: {
    ...Typography.caption,
    color: Colors.text.secondary,
    fontStyle: 'italic',
  },
  date: {
    ...Typography.caption,
    color: Colors.text.tertiary,
  },
  metricsContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  metric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  metricText: {
    ...Typography.small,
    color: Colors.text.secondary,
  },
  doiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.secondary,
  },
  doiText: {
    ...Typography.caption,
    color: Colors.accent,
    fontWeight: '600',
  },
});
