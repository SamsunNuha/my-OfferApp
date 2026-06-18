import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';

export default function AdminNotifications() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleBroadcast = () => {
    if (!title.trim() || !message.trim()) {
      Alert.alert('Error', 'Please fill in both title and message.');
      return;
    }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setTitle('');
      setMessage('');
      Alert.alert('Broadcast Sent', 'Push notification successfully broadcasted to all platform subscribers!');
    }, 1500);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Push Notifications</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Broadcast System Announcement</Text>
        <Text style={styles.label}>NOTIFICATION TITLE</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="e.g. Major Weekend Discounts" placeholderTextColor="#9ca3af" />
        
        <Text style={styles.label}>MESSAGE BODY</Text>
        <TextInput style={[styles.input, { height: 100 }]} multiline value={message} onChangeText={setMessage} placeholder="Type notification details here..." placeholderTextColor="#9ca3af" />

        <TouchableOpacity style={styles.btn} onPress={handleBroadcast} disabled={sending}>
          {sending ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Send Broadcast Alert</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111827' },
  container: { padding: 24 },
  title: { color: '#ffffff', fontSize: 28, fontWeight: '700', marginBottom: 24 },
  card: { backgroundColor: '#1f2937', padding: 24, borderRadius: 16, borderWidth: 1, borderColor: '#374151' },
  sectionTitle: { color: '#ffffff', fontSize: 18, fontWeight: '600', marginBottom: 16 },
  label: { color: '#9ca3af', fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#111827', color: '#ffffff', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#374151', textAlignVertical: 'top' },
  btn: { backgroundColor: '#7B2FF7', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  btnText: { color: 'white', fontSize: 15, fontWeight: '600' },
});
