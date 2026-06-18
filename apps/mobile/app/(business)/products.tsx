import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';

const INITIAL_PRODUCTS = [
  { name: 'Fresh Milk 1L', price: 450, code: 'MK-112' },
  { name: 'Red Rice 5kg', price: 1100, code: 'RC-821' },
  { name: 'White Sugar 1kg', price: 340, code: 'SG-491' },
];

export default function BusinessProducts() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [code, setCode] = useState('');

  const handleAdd = () => {
    if (!name.trim() || !price.trim() || !code.trim()) {
      Alert.alert('Error', 'Please fill in all product fields.');
      return;
    }
    setProducts(prev => [...prev, { name: name.trim(), price: Number(price), code: code.trim() }]);
    setName('');
    setPrice('');
    setCode('');
    Alert.alert('Success', 'Product catalog item added successfully.');
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Product Catalog</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Add New Product SKU</Text>
        
        <Text style={styles.label}>PRODUCT NAME</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Fresh Milk 1L" />

        <Text style={styles.label}>PRICE (LKR)</Text>
        <TextInput style={styles.input} value={price} onChangeText={price => setPrice(price.replace(/[^0-9]/g, ''))} placeholder="e.g. 450" keyboardType="numeric" />

        <Text style={styles.label}>SKU CODE</Text>
        <TextInput style={styles.input} value={code} onChangeText={setCode} placeholder="e.g. MK-112" />

        <TouchableOpacity style={styles.btn} onPress={handleAdd}>
          <Text style={styles.btnText}>Add Product to SKU List</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Active Products ({products.length})</Text>
        {products.map((p, idx) => (
          <View key={idx} style={styles.row}>
            <View>
              <Text style={styles.prodName}>{p.name}</Text>
              <Text style={styles.prodCode}>SKU: {p.code}</Text>
            </View>
            <Text style={styles.prodPrice}>Rs. {p.price}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f5f3ff' },
  container: { padding: 24 },
  title: { color: '#1e1b4b', fontSize: 28, fontWeight: '700', marginBottom: 24 },
  card: { backgroundColor: '#ffffff', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#e9d5ff', marginBottom: 24, shadowColor: '#7b2ff7', shadowOpacity: 0.05, shadowRadius: 10, elevation: 4 },
  sectionTitle: { color: '#1e1b4b', fontSize: 18, fontWeight: '600', marginBottom: 16 },
  label: { color: '#4b5563', fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, color: '#1e1b4b' },
  btn: { backgroundColor: '#7B2FF7', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  btnText: { color: 'white', fontSize: 15, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderColor: '#f3f4f6' },
  prodName: { color: '#1e1b4b', fontSize: 15, fontWeight: '600' },
  prodCode: { color: '#6b7280', fontSize: 12, marginTop: 2 },
  prodPrice: { color: '#7B2FF7', fontSize: 15, fontWeight: '700' },
});
