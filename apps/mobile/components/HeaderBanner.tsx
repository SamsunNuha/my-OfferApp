// components/HeaderBanner.tsx
import React from 'react';
import { View, Image, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors } from '../src/constants/Colors';

// Placeholder banner image – replace with real asset URL if available
const BANNER_URL = 'https://images.unsplash.com/photo-1508780709619-79562169bc64?w=800&h=300&fit=crop';

export default function HeaderBanner() {
  return (
    <View style={styles.bannerContainer}>
      <Image source={{ uri: BANNER_URL }} style={styles.bannerImage} />
      <View style={styles.overlay} />
      <Text style={styles.title}>Featured Offers</Text>
    </View>
  );
}

const { width } = Dimensions.get('window');
const styles = StyleSheet.create({
  bannerContainer: {
    width: width - 32,
    height: 180,
    borderRadius: 20,
    overflow: 'hidden',
    alignSelf: 'center',
    marginVertical: 16,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  title: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'Inter',
  },
});
