import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function AdminSettings() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>System Settings</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Configurations</Text>
        <Text style={styles.text}>Configure parameters for OfferHub Sri Lanka backend.</Text>
        <View style={styles.row}>
          <Text style={styles.lbl}>District Filters</Text>
          <Text style={styles.val}>Enabled (25 Districts)</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.lbl}>Automatic Offer Expiry</Text>
          <Text style={styles.val}>Enabled (7 Days)</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.lbl}>Admin MFA Enforcement</Text>
          <Text style={styles.val}>Disabled</Text>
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
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderColor: '#374151' },
  lbl: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  val: { color: '#9ca3af', fontSize: 13 },
});
