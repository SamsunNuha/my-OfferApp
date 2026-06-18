import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export default function AdminBanners() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Promotional Banners</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Active Banner Sliders</Text>
        <Text style={styles.text}>
          Upload and configure primary carousel banners shown at the top of the mobile home feed.
        </Text>
        
        <View style={styles.bannerMock}>
          <Text style={styles.mockTitle}>Keells Weekend Bonanza</Text>
          <Text style={styles.mockDetail}>Active: Colombo, Gampaha, Kalutara</Text>
        </View>

        <TouchableOpacity style={styles.btn}>
          <Text style={styles.btnText}>+ Create New Promo Banner</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111827' },
  container: { padding: 24 },
  title: { color: '#ffffff', fontSize: 28, fontWeight: '700', marginBottom: 24 },
  card: { backgroundColor: '#1f2937', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#374151' },
  sectionTitle: { color: '#ffffff', fontSize: 18, fontWeight: '600', marginBottom: 12 },
  text: { color: '#9ca3af', fontSize: 14, lineHeight: 20, marginBottom: 20 },
  bannerMock: { backgroundColor: '#111827', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#374151', marginBottom: 20 },
  mockTitle: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  mockDetail: { color: '#9ca3af', fontSize: 12, marginTop: 4 },
  btn: { backgroundColor: '#7B2FF7', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  btnText: { color: 'white', fontSize: 14, fontWeight: '600' },
});
