import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/lib/AuthContext';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../src/lib/firebase';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';

const districts = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya",
  "Galle", "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar",
  "Vavuniya", "Mullaitivu", "Batticaloa", "Ampara", "Trincomalee",
  "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa", "Badulla",
  "Monaragala", "Ratnapura", "Kegalle"
];

export default function UserSettings() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [district, setDistrict] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    async function loadUserProfile() {
      if (!user) return;
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          setDistrict(snap.data().district || 'Colombo');
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadUserProfile();
  }, [user]);

  const handleDistrictChange = async (newDist: string) => {
    setDistrict(newDist);
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { district: newDist });
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Account Profile</Text>
          <Text style={styles.infoText}>Email: {user?.email}</Text>
        </View>

        {/* Location Preferences */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>District Preferences</Text>
          <Text style={styles.infoLabel}>Filter offers by district:</Text>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={district} onValueChange={handleDistrictChange}>
              {districts.map(d => (
                <Picker.Item key={d} label={d} value={d} color="#111827" />
              ))}
            </Picker>
          </View>
        </View>

        {/* App Preferences */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Push Notifications</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={notificationsEnabled ? '#7B2FF7' : '#f4f3f4'}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Dark Theme Mode</Text>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={darkMode ? '#7B2FF7' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Log Out button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#ffffff" style={{ marginRight: 8 }} />
          <Text style={styles.logoutText}>Log Out Account</Text>
        </TouchableOpacity>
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
  sectionCard: { backgroundColor: '#22003D', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 16 },
  sectionTitle: { color: '#ffffff', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  infoText: { color: '#D1C4E9', fontSize: 14 },
  infoLabel: { color: '#9E8FB2', fontSize: 13, marginBottom: 8 },
  pickerWrap: { backgroundColor: '#ffffff', borderRadius: 10, marginTop: 4 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  switchLabel: { color: '#D1C4E9', fontSize: 14, fontWeight: '500' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ef4444', paddingVertical: 14, borderRadius: 12, marginTop: 10 },
  logoutText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
});
