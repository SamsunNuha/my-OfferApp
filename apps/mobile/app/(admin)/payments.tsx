import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function AdminPayments() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>System Payments & Payouts</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Sponsor Placements & Payout Audits</Text>
        <Text style={styles.text}>
          Merchant subscription revenues, banner advertisement slots, and feature-boosting payouts are managed here.
        </Text>
        <View style={styles.row}>
          <Text style={styles.lbl}>Monthly Ad Revenue</Text>
          <Text style={styles.val}>LKR 142,500.00</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.lbl}>Pending Vendor Payouts</Text>
          <Text style={styles.val}>LKR 0.00</Text>
        </View>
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
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#374151' },
  lbl: { color: '#ffffff', fontSize: 14, fontWeight: '500' },
  val: { color: '#22c55e', fontSize: 15, fontWeight: '700' },
});
