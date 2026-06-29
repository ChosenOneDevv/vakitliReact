import React from 'react';
import { ImageBackground, StyleSheet, ViewStyle, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

const BACKGROUND_IMAGE_MAP: Record<string, any> = {
  mosque: require('../../../assets/images/backgrounds/mosque.jpg'),
  kaaba: require('../../../assets/images/backgrounds/kaaba.jpg'),
  quran: require('../../../assets/images/backgrounds/quran.jpg'),
  crescent: require('../../../assets/images/backgrounds/crescent.jpg'),
  nature: require('../../../assets/images/backgrounds/nature.jpg'),
};

interface BackgroundImageProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function BackgroundImage({ children, style }: BackgroundImageProps) {
  const { settings, colors } = useTheme();
  const bgImage = settings.backgroundImage;

  if (!bgImage || !BACKGROUND_IMAGE_MAP[bgImage]) {
    return <>{children}</>;
  }

  return (
    <ImageBackground
      source={BACKGROUND_IMAGE_MAP[bgImage]}
      style={[styles.background, style]}
      resizeMode="cover"
      imageStyle={styles.image}
    >
      <View style={[styles.overlay, { backgroundColor: colors.background + 'CC' }]} />
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  image: { opacity: 0.8 },
  overlay: { ...StyleSheet.absoluteFillObject },
});
