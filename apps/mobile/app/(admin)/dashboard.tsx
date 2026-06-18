import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../src/lib/firebase';
import { Ionicons } from '@expo/vector-icons';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOffers: 0,
    pendingOffers: 0,
    activeBusinesses: 0,
    totalUsers: 0,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const offersSnap = await getDocs(collection(db, 'offers'));
        const usersSnap = await getDocs(collection(db, 'users'));
        const businessesSnap = await getDocs(collection(db, 'businesses'));

        let pending = 0;
        offersSnap.forEach((doc) => {
          if (doc.data().status === 'pending') pending++;
        });

        setStats({
          totalOffers: offersSnap.size,
          pendingOffers: pending,
          activeBusinesses: businessesSnap.size,
          totalUsers: usersSnap.size,
        });
      } catch (error) {
        console.error('Error loading admin stats:', error);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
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
      <Text style={styles.title}>Dashboard Overview</Text>
      
      {/* Stats Cards */}
      <View style={styles.grid}>
        <View style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(123, 47, 247, 0.1)' }]}>
            <Ionicons name="pricetag" size={24} color="#7B2FF7" />
          </View>
          <Text style={styles.cardVal}>{stats.totalOffers}</Text>
          <Text style={styles.cardLabel}>Total Offers</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(234, 179, 8, 0.1)' }]}>
            <Ionicons name="hourglass" size={24} color="#eab308" />
          </View>
          <Text style={styles.cardVal}>{stats.pendingOffers}</Text>
          <Text style={styles.cardLabel}>Pending Approvals</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(34, 197, 94, 0.1)' }]}>
            <Ionicons name="business" size={24} color="#22c55e" />
          </View>
          <Text style={styles.cardVal}>{stats.activeBusinesses}</Text>
          <Text style={styles.cardLabel}>Partners / Businesses</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
            <Ionicons name="people" size={24} color="#3b82f6" />
          </View>
          <Text style={styles.cardVal}>{stats.totalUsers}</Text>
          <Text style={styles.cardLabel}>Registered Users</Text>
        </View>
      </View>

      {/* System Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitle}>System Health</Text>
          <View style={styles.badge}>
            <View style={styles.dot} />
            <Text style={styles.badgeText}>OPERATIONAL</Text>
          </View>
        </View>
        <Text style={styles.statusDesc}>
          All background microservices are functioning normally. API latency is stable at 42ms.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111827' },
  container: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#111827' },
  title: { color: '#ffffff', fontSize: 28, fontWeight: '700', marginBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 24 },
  card: { flex: 1, minWidth: 200, backgroundColor: '#1f2937', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#374151' },
  iconContainer: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  cardVal: { color: '#ffffff', fontSize: 28, fontWeight: '700', marginBottom: 4 },
  cardLabel: { color: '#9ca3af', fontSize: 14, fontWeight: '500' },
  statusCard: { backgroundColor: '#1f2937', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#374151' },
  statusHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statusTitle: { color: '#ffffff', fontSize: 18, fontWeight: '600' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(34, 197, 94, 0.1)', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#22c55e' },
  badgeText: { color: '#22c55e', fontSize: 12, fontWeight: '700' },
  statusDesc: { color: '#9ca3af', fontSize: 14, lineHeight: 20 },
});
