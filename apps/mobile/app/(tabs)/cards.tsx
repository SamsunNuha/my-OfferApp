import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, ScrollView, ListRenderItemInfo } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/constants/Colors';
import { useCards, CardInfo } from '../../src/lib/CardContext';
import { luhnCheck } from '../../src/lib/paymentUtils';
import { Ionicons } from '@expo/vector-icons';

export default function CardsScreen() {
  const router = useRouter();
  const { cards, addCard, removeCard, loadCards } = useCards();

  const [number, setNumber] = useState('');
  const [holderName, setHolderName] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [cvv, setCvv] = useState('');
  const [brand, setBrand] = useState('');

  useEffect(() => {
    loadCards();
  }, []);

  // Format card number with spaces every 4 digits
  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, '').slice(0, 16);
    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    setNumber(formatted);
  };

  // Format CVV - only allow 3 digits
  const formatCvv = (text: string) => {
    const cleaned = text.replace(/\D/g, '').slice(0, 3);
    setCvv(cleaned);
  };

  // Format expiry month - only allow 2 digits, max 12
  const formatExpiryMonth = (text: string) => {
    let cleaned = text.replace(/\D/g, '').slice(0, 2);
    if (cleaned.length === 2 && parseInt(cleaned) > 12) {
      cleaned = '12';
    }
    if (cleaned.length === 2 && parseInt(cleaned) < 1) {
      cleaned = '01';
    }
    setExpiryMonth(cleaned);
  };

  // Format expiry year - only allow 2 digits
  const formatExpiryYear = (text: string) => {
    const cleaned = text.replace(/\D/g, '').slice(0, 2);
    setExpiryYear(cleaned);
  };

  // Auto-detect card brand from number
  const detectBrand = (num: string): string => {
    const cleaned = num.replace(/\s/g, '');
    if (/^4/.test(cleaned)) return 'Visa';
    if (/^5[1-5]/.test(cleaned)) return 'MasterCard';
    if (/^3[47]/.test(cleaned)) return 'Amex';
    if (/^6(?:011|5)/.test(cleaned)) return 'Discover';
    return '';
  };

  useEffect(() => {
    const detected = detectBrand(number);
    if (detected) setBrand(detected);
  }, [number]);

  const handleAdd = async () => {
    const cleanedNumber = number.replace(/\s/g, '');
    
    if (!cleanedNumber || !holderName.trim() || !expiryMonth || !expiryYear || !cvv) {
      Alert.alert('Missing fields', 'Please fill all card details.');
      return;
    }

    // Validate card number is exactly 16 digits
    if (cleanedNumber.length !== 16) {
      Alert.alert('Invalid Card', 'Card number must be exactly 16 digits.');
      return;
    }

    // Validate CVV is exactly 3 digits
    if (cvv.length !== 3) {
      Alert.alert('Invalid CVV', 'CVV/PIN must be exactly 3 digits.');
      return;
    }

    // Validate expiry month
    const monthNum = parseInt(expiryMonth);
    if (monthNum < 1 || monthNum > 12) {
      Alert.alert('Invalid Month', 'Expiry month must be between 01 and 12.');
      return;
    }

    // Validate expiry year
    const yearNum = parseInt(expiryYear);
    const currentYear = new Date().getFullYear() % 100; // Get last 2 digits
    if (yearNum < currentYear) {
      Alert.alert('Expired Card', 'Card expiry year has already passed.');
      return;
    }

    // Luhn check
    if (!luhnCheck(cleanedNumber)) {
      Alert.alert('Invalid Card', 'Card number failed Luhn validation check.');
      return;
    }

    const expiry = `${expiryMonth.padStart(2, '0')}/${expiryYear.padStart(2, '0')}`;
    const detectedBrand = brand || detectBrand(cleanedNumber) || 'Unknown';

    try {
      await addCard({ number: cleanedNumber, holderName: holderName.trim(), expiry, brand: detectedBrand });
      Alert.alert('Success', `${detectedBrand} card added successfully!`);
      setNumber('');
      setHolderName('');
      setExpiryMonth('');
      setExpiryYear('');
      setCvv('');
      setBrand('');
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to add card. Please try again.');
    }
  };

  const handleRemoveCard = (cardId: string) => {
    Alert.alert(
      'Remove Card',
      'Are you sure you want to delete this card?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            removeCard(cardId);
            Alert.alert('Deleted', 'Card has been removed.');
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: ListRenderItemInfo<CardInfo>) => (
    <View style={styles.cardItem}>
      <View style={styles.cardTopRow}>
        <View style={styles.cardBrandBadge}>
          <Text style={styles.cardBrandText}>{item.brand}</Text>
        </View>
        <Ionicons name="card" size={24} color="#a855f7" />
      </View>
      <Text style={styles.cardNumber}>•••• •••• •••• {item.number.slice(-4)}</Text>
      <View style={styles.cardBottomRow}>
        <View>
          <Text style={styles.cardDetailLabel}>Card Holder</Text>
          <Text style={styles.cardDetailValue}>{item.holderName}</Text>
        </View>
        <View>
          <Text style={styles.cardDetailLabel}>Expires</Text>
          <Text style={styles.cardDetailValue}>{item.expiry}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.deleteBtn} onPress={() => handleRemoveCard(item.id)}>
        <Ionicons name="trash-outline" size={16} color="#dc2626" />
        <Text style={styles.deleteTxt}>Remove Card</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.header}>My Cards</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Saved Cards List */}
      <FlatList
        data={cards}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        scrollEnabled={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="card-outline" size={48} color="#d1d5db" />
            <Text style={styles.empty}>No cards added yet.</Text>
            <Text style={styles.emptySubtext}>Add a card below to get started.</Text>
          </View>
        }
      />

      {/* Add Card Form */}
      <View style={styles.form}>
        <Text style={styles.formTitle}>Add New Card</Text>

        <Text style={styles.inputLabel}>CARD NUMBER</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="card-outline" size={18} color="#9ca3af" />
          <TextInput
            placeholder='0000 0000 0000 0000'
            value={number}
            onChangeText={formatCardNumber}
            style={styles.input}
            keyboardType='numeric'
            maxLength={19}
            placeholderTextColor="#9ca3af"
          />
          {brand ? <Text style={styles.brandTag}>{brand}</Text> : null}
        </View>

        <Text style={styles.inputLabel}>CARD HOLDER NAME</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="person-outline" size={18} color="#9ca3af" />
          <TextInput
            placeholder='Full name on card'
            value={holderName}
            onChangeText={setHolderName}
            style={styles.input}
            placeholderTextColor="#9ca3af"
            autoCapitalize="words"
          />
        </View>

        <View style={styles.rowFields}>
          <View style={styles.halfField}>
            <Text style={styles.inputLabel}>EXPIRY MONTH</Text>
            <View style={styles.inputContainer}>
              <TextInput
                placeholder='MM'
                value={expiryMonth}
                onChangeText={formatExpiryMonth}
                style={[styles.input, { textAlign: 'center' }]}
                keyboardType='numeric'
                maxLength={2}
                placeholderTextColor="#9ca3af"
              />
            </View>
          </View>
          <View style={styles.halfField}>
            <Text style={styles.inputLabel}>EXPIRY YEAR</Text>
            <View style={styles.inputContainer}>
              <TextInput
                placeholder='YY'
                value={expiryYear}
                onChangeText={formatExpiryYear}
                style={[styles.input, { textAlign: 'center' }]}
                keyboardType='numeric'
                maxLength={2}
                placeholderTextColor="#9ca3af"
              />
            </View>
          </View>
          <View style={styles.halfField}>
            <Text style={styles.inputLabel}>CVV / PIN</Text>
            <View style={styles.inputContainer}>
              <TextInput
                placeholder='•••'
                value={cvv}
                onChangeText={formatCvv}
                style={[styles.input, { textAlign: 'center' }]}
                keyboardType='numeric'
                maxLength={3}
                secureTextEntry={true}
                placeholderTextColor="#9ca3af"
              />
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Ionicons name="add-circle-outline" size={20} color="#fff" />
          <Text style={styles.addBtnText}>Add Card</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back-outline" size={18} color="#6b21a8" />
          <Text style={styles.backBtnText}>Back to Profile</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#faf5ff', paddingHorizontal: 20, paddingTop: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, paddingTop: 20 },
  backButton: { padding: 4 },
  header: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  
  // Card display styles
  cardItem: { backgroundColor: '#1e1b4b', padding: 20, borderRadius: 16, marginBottom: 16, shadowColor: '#6b21a8', shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardBrandBadge: { backgroundColor: 'rgba(168, 85, 247, 0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  cardBrandText: { color: '#c4b5fd', fontSize: 12, fontWeight: '700' },
  cardNumber: { fontSize: 20, fontWeight: '600', color: '#ffffff', letterSpacing: 2, marginBottom: 16 },
  cardBottomRow: { flexDirection: 'row', justifyContent: 'space-between' },
  cardDetailLabel: { fontSize: 10, color: '#a5b4fc', marginBottom: 2, textTransform: 'uppercase' },
  cardDetailValue: { fontSize: 14, color: '#ffffff', fontWeight: '600' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, alignSelf: 'flex-end', paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(220, 38, 38, 0.15)', borderRadius: 8 },
  deleteTxt: { color: '#fca5a5', fontWeight: '600', fontSize: 12 },
  
  // Empty state
  emptyContainer: { alignItems: 'center', paddingVertical: 40 },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 12, fontSize: 16, fontWeight: '600' },
  emptySubtext: { textAlign: 'center', color: '#9ca3af', marginTop: 4, fontSize: 13 },
  
  // Form styles
  form: { marginTop: 24, backgroundColor: '#ffffff', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#f3f4f6' },
  formTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 20 },
  inputLabel: { color: '#374151', fontSize: 11, fontWeight: '700', marginBottom: 6, letterSpacing: 0.5 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', padding: 12, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#e5e7eb', gap: 8 },
  input: { flex: 1, color: '#111827', fontSize: 15 },
  brandTag: { backgroundColor: '#f3e8ff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  rowFields: { flexDirection: 'row', gap: 12 },
  halfField: { flex: 1 },
  
  // Buttons
  addBtn: { backgroundColor: Colors.primary, padding: 14, borderRadius: 12, alignItems: 'center', marginBottom: 12, flexDirection: 'row', justifyContent: 'center', gap: 8 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  backBtn: { borderColor: '#6b21a8', borderWidth: 1.5, padding: 14, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 },
  backBtnText: { color: '#6b21a8', fontWeight: '600', fontSize: 15 },
});
