import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

const CATEGORIES = [
  { name: 'Groceries', count: 124 },
  { name: 'Fashion & Clothing', count: 86 },
  { name: 'Electronics', count: 52 },
  { name: 'Dining & Food', count: 41 },
  { name: 'Health & Beauty', count: 35 },
];

export default function AdminCategories() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Categories</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Campaign Categories</Text>
        {CATEGORIES.map((cat, idx) => (
          <View key={idx} style={styles.row}>
            <Text style={styles.lbl}>{cat.name}</Text>
            <Text style={styles.val}>{cat.count} offers</Text>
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
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderColor: '#374151' },
  lbl: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  val: { color: '#9ca3af', fontSize: 13 },
});
