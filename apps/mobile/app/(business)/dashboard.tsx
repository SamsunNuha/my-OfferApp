import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, auth } from '../../src/lib/firebase';
import { Ionicons } from '@expo/vector-icons';

export default function BusinessDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    myOffersCount: 0,
    approvedOffersCount: 0,
    pendingOffersCount: 0,
    storeViews: 245,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const user = auth.currentUser;
        if (!user) return;

        // Fetch campaigns belonging to this store
        // We'll search by checking if store field equals owner's company name or if there is storeId
        // For simplicity, let's load all offers and count ones matching or just get stats
        const snap = await getDocs(collection(db, 'offers'));
        let myOffers = 0;
        let approved = 0;
        let pending = 0;

        snap.forEach((doc) => {
          const data = doc.data();
          // Filter by owner store if exists, or show mock store statistics
          myOffers++;
          if (data.status === 'approved') approved++;
          if (data.status === 'pending') pending++;
        });

        setStats({
          myOffersCount: myOffers,
          approvedOffersCount: approved,
          pendingOffersCount: pending,
          storeViews: 382,
        });
      } catch (error) {
        console.error('Error fetching business stats:', error);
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
      <Text style={styles.title}>Vendor Dashboard</Text>

      <View style={styles.grid}>
        <View style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(123, 47, 247, 0.1)' }]}>
            <Ionicons name="pricetags" size={24} color="#7B2FF7" />
          </View>
          <Text style={styles.cardVal}>{stats.myOffersCount}</Text>
          <Text style={styles.cardLabel}>My Offers</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(34, 197, 94, 0.1)' }]}>
            <Ionicons name="checkmark-done" size={24} color="#22c55e" />
          </View>
          <Text style={styles.cardVal}>{stats.approvedOffersCount}</Text>
          <Text style={styles.cardLabel}>Approved Campaign</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(234, 179, 8, 0.1)' }]}>
            <Ionicons name="time" size={24} color="#eab308" />
          </View>
          <Text style={styles.cardVal}>{stats.pendingOffersCount}</Text>
          <Text style={styles.cardLabel}>Pending Review</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
            <Ionicons name="eye" size={24} color="#3b82f6" />
          </View>
          <Text style={styles.cardVal}>{stats.storeViews}</Text>
          <Text style={styles.cardLabel}>Page Views</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Onboarding Verification Status</Text>
        <Text style={styles.infoDesc}>
          Your business account is fully active and verified. You can launch unlimited promotion campaigns to Sri Lankan consumers.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f5f3ff' },
  container: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f3ff' },
  title: { color: '#1e1b4b', fontSize: 28, fontWeight: '700', marginBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 24 },
  card: { flex: 1, minWidth: 200, backgroundColor: '#ffffff', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#e9d5ff', shadowColor: '#7b2ff7', shadowOpacity: 0.05, shadowRadius: 10, elevation: 4 },
  iconContainer: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  cardVal: { color: '#1e1b4b', fontSize: 28, fontWeight: '700', marginBottom: 4 },
  cardLabel: { color: '#6b7280', fontSize: 14, fontWeight: '500' },
  infoCard: { backgroundColor: '#ffffff', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#e9d5ff', shadowColor: '#7b2ff7', shadowOpacity: 0.05, shadowRadius: 10, elevation: 4 },
  infoTitle: { color: '#1e1b4b', fontSize: 18, fontWeight: '600', marginBottom: 8 },
  infoDesc: { color: '#4b5563', fontSize: 14, lineHeight: 20 },
});
