import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../src/lib/firebase';

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        const snap = await getDocs(collection(db, 'orders'));
        const list: any[] = [];
        snap.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });
        setOrders(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7B2FF7" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>System Orders & Reports</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>All Transactions ({orders.length})</Text>
        {orders.length === 0 ? (
          <Text style={styles.emptyText}>No transactions or order reports found in system.</Text>
        ) : (
          orders.map((o) => (
            <View key={o.id} style={styles.orderRow}>
              <View>
                <Text style={styles.orderId}>Order #{o.id.substring(0, 8).toUpperCase()}</Text>
                <Text style={styles.orderDetail}>User: {o.userName || o.userId || 'Anonymous'}</Text>
                <Text style={styles.orderDetail}>District: {o.district || 'Colombo'}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.orderPrice}>LKR {o.amount || o.total || '0.00'}</Text>
                <Text style={styles.orderDate}>{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : 'Recent'}</Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111827' },
  container: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#111827' },
  title: { color: '#ffffff', fontSize: 28, fontWeight: '700', marginBottom: 24 },
  card: { backgroundColor: '#1f2937', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#374151' },
  sectionTitle: { color: '#ffffff', fontSize: 18, fontWeight: '600', marginBottom: 16 },
  emptyText: { color: '#9ca3af', fontSize: 14, textAlign: 'center', paddingVertical: 24 },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderColor: '#374151' },
  orderId: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  orderDetail: { color: '#9ca3af', fontSize: 12, marginTop: 2 },
  orderPrice: { color: '#7B2FF7', fontSize: 15, fontWeight: '700' },
  orderDate: { color: '#9ca3af', fontSize: 12, marginTop: 2 },
});
