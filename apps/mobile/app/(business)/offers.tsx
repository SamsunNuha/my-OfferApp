import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import { collection, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../../src/lib/firebase';
import { Picker } from '@react-native-picker/picker';

const districts = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya",
  "Galle", "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar",
  "Vavuniya", "Mullaitivu", "Batticaloa", "Ampara", "Trincomalee",
  "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa", "Badulla",
  "Monaragala", "Ratnapura", "Kegalle"
];

export default function BusinessOffers() {
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [store, setStore] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [submitting, setSubmitting] = useState(false);

  async function fetchMyOffers() {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'offers'));
      const list: any[] = [];
      snap.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setOffers(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMyOffers();
  }, []);

  const handleLaunchCampaign = async () => {
    if (!title.trim() || !price.trim() || !store.trim()) {
      Alert.alert('Error', 'Please fill in all campaign details.');
      return;
    }
    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, 'offers'), {
        title: title.trim(),
        price: Number(price),
        store: store.trim(),
        district,
        status: 'pending', // Pending Admin Moderation!
        createdAt: new Date().toISOString(),
      });
      setOffers(prev => [{ id: docRef.id, title, price: Number(price), store, district, status: 'pending' }, ...prev]);
      setTitle('');
      setPrice('');
      setStore('');
      Alert.alert('Campaign Submitted', 'Your campaign flyer has been submitted to Admin Moderation.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit campaign.');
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
      <Text style={styles.title}>Campaign Manager</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Launch New Promotion Campaign</Text>
        
        <Text style={styles.label}>PROMOTION TITLE</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="e.g. 20% Off Fresh Vegetables" />

        <Text style={styles.label}>PROMO PRICE (LKR)</Text>
        <TextInput style={styles.input} value={price} onChangeText={price => setPrice(price.replace(/[^0-9]/g, ''))} placeholder="e.g. 800" keyboardType="numeric" />

        <Text style={styles.label}>STORE NAME / BRAND</Text>
        <TextInput style={styles.input} value={store} onChangeText={setStore} placeholder="e.g. Keells Super" />

        <Text style={styles.label}>TARGET DISTRICT</Text>
        <View style={styles.pickerWrap}>
          <Picker selectedValue={district} onValueChange={setDistrict}>
            {districts.map(d => (
              <Picker.Item key={d} label={d} value={d} color="#111827" />
            ))}
          </Picker>
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleLaunchCampaign} disabled={submitting}>
          {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Submit Campaign Flyer</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Submitted Campaign List</Text>
        {offers.map((o) => (
          <View key={o.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.offerTitle}>{o.title}</Text>
              <Text style={styles.offerStore}>{o.store} · Rs. {o.price}</Text>
              <Text style={styles.offerDistrict}>📍 {o.district || 'Colombo'}</Text>
            </View>
            <View style={[styles.statusBadge, o.status === 'approved' ? styles.approved : styles.pending]}>
              <Text style={styles.statusText}>{(o.status || 'pending').toUpperCase()}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f5f3ff' },
  container: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f3ff' },
  title: { color: '#1e1b4b', fontSize: 28, fontWeight: '700', marginBottom: 24 },
  card: { backgroundColor: '#ffffff', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#e9d5ff', marginBottom: 24, shadowColor: '#7b2ff7', shadowOpacity: 0.05, shadowRadius: 10, elevation: 4 },
  sectionTitle: { color: '#1e1b4b', fontSize: 18, fontWeight: '600', marginBottom: 16 },
  label: { color: '#4b5563', fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, color: '#1e1b4b' },
  pickerWrap: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, marginTop: 6 },
  btn: { backgroundColor: '#7B2FF7', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  btnText: { color: 'white', fontSize: 15, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderColor: '#f3f4f6' },
  offerTitle: { color: '#1e1b4b', fontSize: 15, fontWeight: '600' },
  offerStore: { color: '#6b7280', fontSize: 13, marginTop: 2 },
  offerDistrict: { color: '#6b7280', fontSize: 12, marginTop: 2 },
  statusBadge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12 },
  approved: { backgroundColor: 'rgba(34, 197, 94, 0.15)' },
  pending: { backgroundColor: 'rgba(234, 179, 8, 0.15)' },
  statusText: { fontSize: 10, fontWeight: '700', color: '#1e1b4b' },
});
