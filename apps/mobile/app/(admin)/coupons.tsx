import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

const COUPONS = [
  { code: 'OFFERLANKA10', discount: '10% OFF', status: 'Active' },
  { code: 'KEELLS500', discount: 'Rs. 500 OFF', status: 'Active' },
  { code: 'PROMOFREE', discount: 'Free Delivery', status: 'Expired' },
];

export default function AdminCoupons() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Coupons & Promo Codes</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Global Promotional Discounts</Text>
        {COUPONS.map((c, idx) => (
          <View key={idx} style={styles.row}>
            <View>
              <Text style={styles.code}>{c.code}</Text>
              <Text style={styles.desc}>{c.discount}</Text>
            </View>
            <View style={[styles.badge, c.status === 'Active' ? styles.active : styles.expired]}>
              <Text style={styles.badgeText}>{c.status.toUpperCase()}</Text>
            </View>
          </View>
        ))}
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
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderColor: '#374151' },
  code: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  desc: { color: '#9ca3af', fontSize: 12, marginTop: 2 },
  badge: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 6 },
  active: { backgroundColor: 'rgba(34,197,94,0.15)' },
  expired: { backgroundColor: 'rgba(239,68,68,0.15)' },
  badgeText: { fontSize: 10, fontWeight: '700', color: '#ffffff' },
});
