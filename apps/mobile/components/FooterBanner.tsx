import React from 'react';
import { View, Image, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { Colors } from '../src/constants/Colors';

// Placeholder image for footer banner – replace with actual asset if available
const FOOTER_BANNER_URL = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&h=200&fit=crop';

export default function FooterBanner() {
  return (
    <View style={styles.bannerContainer}>
      <Image source={{ uri: FOOTER_BANNER_URL }} style={styles.bannerImage} />
      <View style={styles.overlay} />
      <Text style={styles.title}>Explore More Deals</Text>
      <TouchableOpacity style={styles.ctaBtn} onPress={() => console.log('Footer CTA pressed')}>
        <Text style={styles.ctaText}>Shop Now</Text>
      </TouchableOpacity>
    </View>
  );
}

const { width } = Dimensions.get('window');
const styles = StyleSheet.create({
  bannerContainer: {
    width: width - 32,
    height: 140,
    borderRadius: 20,
    overflow: 'hidden',
    alignSelf: 'center',
    marginVertical: 24,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  title: {
    position: 'absolute',
    bottom: 28,
    left: 16,
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'Inter',
  },
  ctaBtn: {
    position: 'absolute',
    bottom: 8,
    left: 16,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  ctaText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
});
