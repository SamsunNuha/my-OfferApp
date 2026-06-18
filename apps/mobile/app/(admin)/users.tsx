import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, FlatList } from 'react-native';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '../../src/lib/firebase';
import { Ionicons } from '@expo/vector-icons';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [onboardName, setOnboardName] = useState('');
  const [onboardEmail, setOnboardEmail] = useState('');
  const [onboardUid, setOnboardUid] = useState('');
  const [onboardRole, setOnboardRole] = useState<'moderator' | 'regional_admin' | 'super_admin'>('moderator');
  const [submitting, setSubmitting] = useState(false);

  async function fetchUsers() {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'users'));
      const list: any[] = [];
      snap.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setUsers(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOnboard = async () => {
    if (!onboardName.trim() || !onboardEmail.trim() || !onboardUid.trim()) {
      Alert.alert('Error', 'Please fill in all staff details.');
      return;
    }
    setSubmitting(true);
    try {
      const docRef = doc(db, 'admins', onboardUid.trim());
      await setDoc(docRef, {
        name: onboardName.trim(),
        email: onboardEmail.trim().toLowerCase(),
        role: onboardRole,
        createdAt: new Date().toISOString(),
        isActive: true,
      });
      Alert.alert('Success', 'Staff onboarded successfully!');
      setOnboardName('');
      setOnboardEmail('');
      setOnboardUid('');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to onboard staff.');
    } finally {
      setSubmitting(false);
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
      <Text style={styles.title}>User Management</Text>

      {/* Staff Onboarding form */}
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Onboard Administrative Staff</Text>
        
        <Text style={styles.label}>FULL NAME</Text>
        <TextInput
          style={styles.input}
          placeholder="Staff Full Name"
          placeholderTextColor="#9ca3af"
          value={onboardName}
          onChangeText={setOnboardName}
        />

        <Text style={styles.label}>EMAIL ADDRESS</Text>
        <TextInput
          style={styles.input}
          placeholder="staff@offerlanka.com"
          placeholderTextColor="#9ca3af"
          value={onboardEmail}
          onChangeText={setOnboardEmail}
          keyboardType="email-address"
        />

        <Text style={styles.label}>FIREBASE USER UID</Text>
        <TextInput
          style={styles.input}
          placeholder="User UID from authentication portal"
          placeholderTextColor="#9ca3af"
          value={onboardUid}
          onChangeText={setOnboardUid}
        />

        <Text style={styles.label}>ROLE</Text>
        <View style={styles.roleTabs}>
          {(['moderator', 'regional_admin', 'super_admin'] as const).map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.roleTab, onboardRole === r && styles.roleTabActive]}
              onPress={() => setOnboardRole(r)}
            >
              <Text style={[styles.roleTabText, onboardRole === r && styles.roleTabActiveText]}>
                {r.toUpperCase().replace('_', ' ')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleOnboard} disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Onboard Staff Member</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Registered users list */}
      <View style={styles.listCard}>
        <Text style={styles.sectionTitle}>Registered Platform Users ({users.length})</Text>
        {users.map((u) => (
          <View key={u.id} style={styles.userRow}>
            <View>
              <Text style={styles.userName}>{u.name || 'Anonymous User'}</Text>
              <Text style={styles.userEmail}>{u.email || u.phone || 'No Contact Info'}</Text>
            </View>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>{(u.role || 'user').toUpperCase()}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111827' },
  container: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#111827' },
  title: { color: '#ffffff', fontSize: 28, fontWeight: '700', marginBottom: 24 },
  formCard: { backgroundColor: '#1f2937', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#374151', marginBottom: 24 },
  sectionTitle: { color: '#ffffff', fontSize: 18, fontWeight: '600', marginBottom: 16 },
  label: { color: '#9ca3af', fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#111827', color: '#ffffff', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#374151' },
  roleTabs: { flexDirection: 'row', gap: 10, marginVertical: 8 },
  roleTab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8, backgroundColor: '#111827', borderWidth: 1, borderColor: '#374151' },
  roleTabActive: { backgroundColor: '#7B2FF7', borderColor: '#7B2FF7' },
  roleTabText: { color: '#9ca3af', fontSize: 11, fontWeight: '600' },
  roleTabActiveText: { color: '#ffffff' },
  button: { backgroundColor: '#7B2FF7', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  buttonText: { color: 'white', fontSize: 15, fontWeight: '600' },
  listCard: { backgroundColor: '#1f2937', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#374151' },
  userRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#374151' },
  userName: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  userEmail: { color: '#9ca3af', fontSize: 13 },
  roleBadge: { backgroundColor: 'rgba(124, 58, 237, 0.1)', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 6 },
  roleBadgeText: { color: '#a78bfa', fontSize: 11, fontWeight: '700' },
});
