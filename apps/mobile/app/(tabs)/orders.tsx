import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, auth } from '../../src/lib/firebase';
import { Ionicons } from '@expo/vector-icons';

export default function UserOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        const user = auth.currentUser;
        if (!user) return;
        const q = query(collection(db, 'orders'), where('userId', '==', user.uid));
        const snap = await getDocs(q);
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
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {orders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>You haven't placed any orders yet.</Text>
            <TouchableOpacity style={styles.browseBtn} onPress={() => router.replace('/(tabs)/home')}>
              <Text style={styles.browseBtnText}>Browse Offers</Text>
            </TouchableOpacity>
          </View>
        ) : (
          orders.map((o) => (
            <View key={o.id} style={styles.orderCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.orderId}>Order #{o.id.substring(0, 8).toUpperCase()}</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>COMPLETED</Text>
                </View>
              </View>
              <Text style={styles.amount}>LKR {o.amount || o.total || '0.00'}</Text>
              <Text style={styles.date}>{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : 'Recent'}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#120021' },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A0033', paddingVertical: 16, paddingHorizontal: 20, paddingTop: 48 },
  backBtn: { marginRight: 16 },
  headerTitle: { color: '#ffffff', fontSize: 20, fontWeight: '700' },
  container: { padding: 20, flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#120021' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },
  emptyText: { color: '#9ca3af', fontSize: 16, textAlign: 'center', marginTop: 16, marginBottom: 24 },
  browseBtn: { backgroundColor: '#7B2FF7', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  browseBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  orderCard: { backgroundColor: '#22003D', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  orderId: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  statusBadge: { backgroundColor: 'rgba(34, 197, 94, 0.15)', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8 },
  statusText: { color: '#22c55e', fontSize: 10, fontWeight: '700' },
  amount: { color: '#7B2FF7', fontSize: 18, fontWeight: '700' },
  date: { color: '#9ca3af', fontSize: 13, marginTop: 4 },
});
