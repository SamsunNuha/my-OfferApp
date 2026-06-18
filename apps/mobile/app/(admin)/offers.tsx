import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Image } from 'react-native';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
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

export default function AdminOffers() {
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');

  // Edit/Add modal forms
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStore, setEditStore] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Add offer form
  const [addTitle, setAddTitle] = useState('');
  const [addPrice, setAddPrice] = useState('');
  const [addStore, setAddStore] = useState('');
  const [addDistrict, setAddDistrict] = useState('Colombo');
  const [showAddForm, setShowAddForm] = useState(false);

  async function fetchOffers() {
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
    fetchOffers();
  }, []);

  const handleStatus = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'offers', id), { status: newStatus });
      setOffers(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
      Alert.alert('Success', `Offer status updated to ${newStatus}`);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert(
      'Confirm Deletion',
      'Are you sure you want to permanently delete this offer campaign?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'offers', id));
              setOffers(prev => prev.filter(o => o.id !== id));
              Alert.alert('Deleted', 'Offer deleted successfully.');
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Failed to delete offer.');
            }
          }
        }
      ]
    );
  };

  const handleSaveEdit = async () => {
    if (!editingId || !editTitle.trim() || !editPrice.trim() || !editStore.trim()) {
      Alert.alert('Error', 'Please fill in all details.');
      return;
    }
    setSubmitting(true);
    try {
      await updateDoc(doc(db, 'offers', editingId), {
        title: editTitle.trim(),
        price: Number(editPrice),
        store: editStore.trim(),
        district: editDistrict,
      });
      setOffers(prev => prev.map(o => o.id === editingId ? { ...o, title: editTitle, price: Number(editPrice), store: editStore, district: editDistrict } : o));
      setEditingId(null);
      Alert.alert('Success', 'Offer updated successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update offer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateOffer = async () => {
    if (!addTitle.trim() || !addPrice.trim() || !addStore.trim()) {
      Alert.alert('Error', 'Please fill in all details.');
      return;
    }
    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, 'offers'), {
        title: addTitle.trim(),
        price: Number(addPrice),
        store: addStore.trim(),
        district: addDistrict,
        status: 'approved',
        createdAt: new Date().toISOString(),
      });
      setOffers(prev => [{ id: docRef.id, title: addTitle, price: Number(addPrice), store: addStore, district: addDistrict, status: 'approved' }, ...prev]);
      setShowAddForm(false);
      setAddTitle('');
      setAddPrice('');
      setAddStore('');
      Alert.alert('Success', 'Offer created successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to create offer.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredOffers = offers.filter(o => {
    if (filter === 'pending') return o.status === 'pending';
    if (filter === 'approved') return o.status === 'approved';
    return true;
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7B2FF7" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Offer Campaigns</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddForm(!showAddForm)}>
          <Text style={styles.addBtnText}>{showAddForm ? 'Close Form' : '+ Add New Offer'}</Text>
        </TouchableOpacity>
      </View>

      {/* Add New Offer Form */}
      {showAddForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Add New Offer Campaign</Text>
          
          <Text style={styles.label}>TITLE</Text>
          <TextInput style={styles.input} value={addTitle} onChangeText={setAddTitle} placeholder="Offer title" placeholderTextColor="#9ca3af" />

          <Text style={styles.label}>PRICE (LKR)</Text>
          <TextInput style={styles.input} value={addPrice} onChangeText={addPrice => setAddPrice(addPrice.replace(/[^0-9]/g, ''))} placeholder="e.g. 1500" placeholderTextColor="#9ca3af" keyboardType="numeric" />

          <Text style={styles.label}>STORE NAME</Text>
          <TextInput style={styles.input} value={addStore} onChangeText={setAddStore} placeholder="e.g. Keells Super" placeholderTextColor="#9ca3af" />

          <Text style={styles.label}>DISTRICT</Text>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={addDistrict} onValueChange={setAddDistrict}>
              {districts.map(d => (
                <Picker.Item key={d} label={d} value={d} color="#111827" />
              ))}
            </Picker>
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleCreateOffer} disabled={submitting}>
            {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.submitBtnText}>Create Offer</Text>}
          </TouchableOpacity>
        </View>
      )}

      {/* Filter Tabs */}
      <View style={styles.tabs}>
        {(['all', 'pending', 'approved'] as const).map(f => (
          <TouchableOpacity key={f} style={[styles.tab, filter === f && styles.tabActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.tabText, filter === f && styles.tabActiveText]}>{f.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Offers List */}
      <View style={styles.listCard}>
        {filteredOffers.length === 0 ? (
          <Text style={styles.emptyText}>No offer campaigns matching selection.</Text>
        ) : (
          filteredOffers.map((o) => (
            <View key={o.id} style={styles.offerRow}>
              {editingId === o.id ? (
                // Edit Inline Form
                <View style={{ flex: 1, gap: 10 }}>
                  <Text style={styles.formTitle}>Edit Offer</Text>
                  <TextInput style={styles.input} value={editTitle} onChangeText={setEditTitle} />
                  <TextInput style={styles.input} value={editPrice} onChangeText={editPrice => setEditPrice(editPrice.replace(/[^0-9]/g, ''))} keyboardType="numeric" />
                  <TextInput style={styles.input} value={editStore} onChangeText={setEditStore} />
                  <View style={styles.pickerWrap}>
                    <Picker selectedValue={editDistrict} onValueChange={setEditDistrict}>
                      {districts.map(d => (
                        <Picker.Item key={d} label={d} value={d} color="#111827" />
                      ))}
                    </Picker>
                  </View>
                  <View style={styles.btnRow}>
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#22c55e' }]} onPress={handleSaveEdit}>
                      <Text style={styles.btnText}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#6b7280' }]} onPress={() => setEditingId(null)}>
                      <Text style={styles.btnText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                // Regular Offer View
                <>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.offerTitle}>{o.title}</Text>
                    <Text style={styles.offerStore}>{o.store} · Rs. {o.price}</Text>
                    <Text style={styles.offerDistrict}>📍 {o.district || 'All districts'}</Text>
                    <View style={[styles.statusBadge, o.status === 'approved' ? styles.statusApproved : styles.statusPending]}>
                      <Text style={styles.statusText}>{(o.status || 'pending').toUpperCase()}</Text>
                    </View>
                  </View>

                  <View style={styles.actions}>
                    {o.status === 'pending' && (
                      <TouchableOpacity style={[styles.actionBtn, styles.approveBtn]} onPress={() => handleStatus(o.id, 'approved')}>
                        <Ionicons name="checkmark" size={14} color="white" />
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity style={[styles.actionBtn, styles.editBtn]} onPress={() => {
                      setEditingId(o.id);
                      setEditTitle(o.title);
                      setEditPrice(String(o.price));
                      setEditStore(o.store);
                      setEditDistrict(o.district || 'Colombo');
                    }}>
                      <Ionicons name="create-outline" size={14} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleDelete(o.id)}>
                      <Ionicons name="trash-outline" size={14} color="white" />
                    </TouchableOpacity>
                  </View>
                </>
              )}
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { color: '#ffffff', fontSize: 28, fontWeight: '700' },
  addBtn: { backgroundColor: '#7B2FF7', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  addBtnText: { color: 'white', fontSize: 14, fontWeight: '600' },
  formCard: { backgroundColor: '#1f2937', padding: 24, borderRadius: 16, borderHeight: 1, borderColor: '#374151', marginBottom: 24 },
  formTitle: { color: '#ffffff', fontSize: 18, fontWeight: '600', marginBottom: 16 },
  label: { color: '#9ca3af', fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#111827', color: '#ffffff', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#374151' },
  pickerWrap: { backgroundColor: '#111827', borderRadius: 10, borderWidth: 1, borderColor: '#374151', marginTop: 6 },
  submitBtn: { backgroundColor: '#7B2FF7', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  submitBtnText: { color: 'white', fontSize: 15, fontWeight: '600' },
  tabs: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  tab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#1f2937', borderWidth: 1, borderColor: '#374151' },
  tabActive: { backgroundColor: '#7B2FF7', borderColor: '#7B2FF7' },
  tabText: { color: '#9ca3af', fontSize: 12, fontWeight: '600' },
  tabActiveText: { color: '#ffffff' },
  listCard: { backgroundColor: '#1f2937', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#374151' },
  emptyText: { color: '#9ca3af', fontSize: 14, textAlign: 'center', paddingVertical: 24 },
  offerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderColor: '#374151', gap: 16 },
  offerTitle: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  offerStore: { color: '#9ca3af', fontSize: 13, marginTop: 2 },
  offerDistrict: { color: '#9ca3af', fontSize: 12, marginTop: 2 },
  statusBadge: { alignSelf: 'flex-start', paddingVertical: 2, paddingHorizontal: 8, borderRadius: 8, marginTop: 6 },
  statusApproved: { backgroundColor: 'rgba(34, 197, 94, 0.15)' },
  statusPending: { backgroundColor: 'rgba(234, 179, 8, 0.15)' },
  statusText: { fontSize: 10, fontWeight: '700', color: '#ffffff' },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  approveBtn: { backgroundColor: '#22c55e' },
  editBtn: { backgroundColor: '#3b82f6' },
  deleteBtn: { backgroundColor: '#ef4444' },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 10 },
  btnText: { color: 'white', fontSize: 13, fontWeight: '600' },
});
