import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function BusinessAnalytics() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Store Analytics</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Campaign Metrics</Text>
        <Text style={styles.text}>Monitor consumer engagement and regional search metrics for your promotions.</Text>
        
        <View style={styles.row}>
          <Text style={styles.lbl}>Campaign Impressions</Text>
          <Text style={styles.val}>1,452 views</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.lbl}>District Conversion Rate</Text>
          <Text style={styles.val}>4.8% clicks</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.lbl}>Most Active District</Text>
          <Text style={styles.val}>Colombo (62%)</Text>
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
  val: { color: '#7B2FF7', fontSize: 15, fontWeight: '700' },
});
