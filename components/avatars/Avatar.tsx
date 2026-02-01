import { View, Text, Image, StyleSheet } from 'react-native';
import { Colors, Typography, BorderRadius } from '@/constants/theme';

interface AvatarProps {
  source?: string;
  name: string;
  size?: 'small' | 'medium' | 'large';
}

const sizes = {
  small: 32,
  medium: 48,
  large: 64,
};

const fontSizes = {
  small: 14,
  medium: 18,
  large: 24,
};

export function Avatar({ source, name, size = 'medium' }: AvatarProps) {
  const avatarSize = sizes[size];
  const fontSize = fontSizes[size];

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <View 
      style={[
        styles.container, 
        { 
          width: avatarSize, 
          height: avatarSize,
          borderRadius: avatarSize / 2,
        }
      ]}
    >
      {source ? (
        <Image 
          source={{ uri: source }} 
          style={[
            styles.image,
            {
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
            }
          ]}
        />
      ) : (
        <Text style={[styles.initials, { fontSize }]}>
          {getInitials(name)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background.dark,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  image: {
    resizeMode: 'cover',
  },
  initials: {
    color: Colors.text.inverse,
    fontWeight: '600',
  },
});
