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
  const handleTitlePress = async () => {
    if (reference.doi) {
      await WebBrowser.openBrowserAsync(`https://doi.org/${reference.doi}`); //mock doi link, replace with actual doi 
    }
  };

  return (
    <Card variant="outlined" style={styles.card}>
      {/* Title with embedded link and inline citation number */}
      <TouchableOpacity onPress={handleTitlePress} activeOpacity={0.7}>
        <View style={styles.titleContainer}>
          <Text style={styles.indexText}>[{index}] </Text>
          <Text style={styles.title} numberOfLines={2}>
            {reference.title}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Content aligned with title */}
      <View style={styles.contentContainer}>
        {/* Authors */}
        <Text style={styles.authors} numberOfLines={1}>
          {reference.authors}
        </Text>

        {/* Journal Info */}
        <View style={styles.metaContainer}>
          <Text style={styles.journal}>{reference.journal}</Text>
          {reference.pub_date && (
            <Text style={styles.date}>{reference.pub_date}</Text>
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
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: Spacing.sm,
  },
  titleContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.xs,
  },
  indexText: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.accent,
  },
  title: {
    ...Typography.body,
    fontWeight: '400',
    color: Colors.text.primary,
    flex: 1,
    textDecorationLine: 'underline',
  },
  contentContainer: {
    marginLeft: 24, // Aligns with title text after "[1] "
    flex: 1,
  },
  authors: {
    ...Typography.caption,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  metaContainer: {
    marginBottom: Spacing.sm,
    flexShrink: 1,
  },
  journal: {
    ...Typography.caption,
    color: Colors.text.secondary,
    fontStyle: 'italic',
    marginBottom: Spacing.xs,
    flexWrap: 'wrap',
  },
  date: {
    ...Typography.caption,
    color: Colors.text.secondary,
  },
  metricsContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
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
});
