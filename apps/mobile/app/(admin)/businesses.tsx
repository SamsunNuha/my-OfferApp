import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../src/lib/firebase';
import { Ionicons } from '@expo/vector-icons';

export default function AdminBusinesses() {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchBusinesses() {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'businesses'));
      const list: any[] = [];
      snap.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setBusinesses(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const handleApprove = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'businesses', id), { status: newStatus });
      setBusinesses(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
      Alert.alert('Success', `Business status updated to ${newStatus}`);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update status.');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7B2FF7" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Partner Businesses</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Business Accounts</Text>
        {businesses.length === 0 ? (
          <Text style={styles.emptyText}>No registered business profiles found.</Text>
        ) : (
          businesses.map((b) => (
            <View key={b.id} style={styles.businessRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.companyName}>{b.companyName || 'Unnamed Store'}</Text>
                <Text style={styles.infoText}>Reg No: {b.registrationNumber || 'N/A'}</Text>
                <Text style={styles.infoText}>Created: {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : 'N/A'}</Text>
              </View>
              <View style={styles.actionCol}>
                <View style={[styles.statusBadge, b.status === 'Approved' ? styles.statusApproved : styles.statusPending]}>
                  <Text style={styles.statusText}>{b.status || 'Pending'}</Text>
                </View>
                <View style={styles.btnRow}>
                  {b.status !== 'Approved' && (
                    <TouchableOpacity style={[styles.actionBtn, styles.btnApprove]} onPress={() => handleApprove(b.id, 'Approved')}>
                      <Ionicons name="checkmark-circle-outline" size={16} color="white" />
                      <Text style={styles.btnText}>Approve</Text>
                    </TouchableOpacity>
                  )}
                  {b.status !== 'Rejected' && (
                    <TouchableOpacity style={[styles.actionBtn, styles.btnReject]} onPress={() => handleApprove(b.id, 'Rejected')}>
                      <Ionicons name="close-circle-outline" size={16} color="white" />
                      <Text style={styles.btnText}>Reject</Text>
                    </TouchableOpacity>
                  )}
                </View>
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
  businessRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderColor: '#374151', gap: 16 },
  companyName: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  infoText: { color: '#9ca3af', fontSize: 12, marginTop: 2 },
  actionCol: { alignItems: 'flex-end', gap: 8 },
  statusBadge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12 },
  statusApproved: { backgroundColor: 'rgba(34, 197, 94, 0.15)' },
  statusPending: { backgroundColor: 'rgba(234, 179, 8, 0.15)' },
  statusText: { color: '#22c55e', fontSize: 11, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 },
  btnApprove: { backgroundColor: '#22c55e' },
  btnReject: { backgroundColor: '#ef4444' },
  btnText: { color: 'white', fontSize: 12, fontWeight: '600' },
});
