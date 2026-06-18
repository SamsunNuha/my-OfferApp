import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function BusinessPayments() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Payments & Billing</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Boost Campaign Ledger</Text>
        <Text style={styles.text}>Manage bills and receipts for premium boosted offer placements.</Text>
        
        <View style={styles.row}>
          <Text style={styles.lbl}>Current Billing Cycle</Text>
          <Text style={styles.val}>Rs. 0.00 due</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.lbl}>Total Placements Paid</Text>
          <Text style={styles.val}>Rs. 15,200.00</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f5f3ff' },
  container: { padding: 24 },
  title: { color: '#1e1b4b', fontSize: 28, fontWeight: '700', marginBottom: 24 },
  card: { backgroundColor: '#ffffff', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#e9d5ff', shadowColor: '#7b2ff7', shadowOpacity: 0.05, shadowRadius: 10, elevation: 4 },
  sectionTitle: { color: '#1e1b4b', fontSize: 18, fontWeight: '600', marginBottom: 12 },
  text: { color: '#4b5563', fontSize: 14, lineHeight: 20, marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderColor: '#f3f4f6' },
  lbl: { color: '#1e1b4b', fontSize: 15, fontWeight: '600' },
  val: { color: '#22c55e', fontSize: 15, fontWeight: '700' },
});
