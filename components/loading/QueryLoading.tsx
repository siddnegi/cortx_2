// loading component to indicate query processing stages
import { View, Text, StyleSheet } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withRepeat, 
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { Colors, Typography, Spacing } from '@/constants/theme';

interface QueryLoadingProps {
  stage?: 'preprocessing' | 'retrieving' | 'analyzing' | 'priortitizing' | 'synthesizing';
}

const stages = {
  preprocessing: 'Preprocessing query...',
  retrieving: 'Retrieving peer-reviewed evidence...',
  analyzing: 'Analyzing information...',
  priortitizing: 'Prioritizing evidence...',
  synthesizing: 'Synthesizing most relevant evidence...',
};

export function QueryLoading({ stage = 'preprocessing' }: QueryLoadingProps) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.3, { duration: 800 }),
        withTiming(1, { duration: 800 })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.dotsContainer, animatedStyle]}>
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </Animated.View>
      <Text style={styles.text}>{stages[stage]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  text: {
    ...Typography.caption,
    color: Colors.text.secondary,
  },
});
