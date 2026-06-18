import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useStripe, CardField } from '@stripe/stripe-react-native';
import { useCart } from '../../src/lib/CartContext';
import { luhnCheck } from '../../src/lib/paymentUtils';

const CheckoutScreen = () => {
  const router = useRouter();
  const { total, clearCart } = useCart();
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [name, setName] = useState('');
  const [processing, setProcessing] = useState(false);
  const { initStripe, createPaymentMethod } = useStripe();

  useEffect(() => {
    const init = async () => {
      const key = process.env.PAYMENT_PUBLIC_KEY || '';
      if (key) {
        await initStripe({ publishableKey: key });
      }
    };
    init();
  }, []);

  const handlePay = async () => {
    if (processing) return;
    // Use Stripe to create payment method (mock)
    const { paymentMethod, error } = await createPaymentMethod({
      type: 'Card',
    });
    if (error) {
      Alert.alert('Payment Error', error.message || 'Failed to process payment');
      return;
    }
    // Mock success flow
    setProcessing(true);
    setTimeout(() => {
      Alert.alert('Success', `Order placed! Total: Rs. ${total.toLocaleString()}`);
      clearCart();
      setProcessing(false);
      router.replace('/(tabs)/home');
    }, 1500);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.cardContainer}>
        <Text style={styles.cardNumber}>•••• •••• •••• {cardNumber.slice(-4) || '0000'}</Text>
        <View style={styles.cardRow}>
          <View>
            <Text style={styles.label}>Cardholder</Text>
            <Text style={styles.value}>{name || 'YOUR NAME'}</Text>
          </View>
          <View>
            <Text style={styles.label}>Expires</Text>
            <Text style={styles.value}>{expiry || 'MM/YY'}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.addCardBtn} onPress={() => Alert.alert('Add Card', 'Feature coming soon')}>
        <Text style={styles.addCardBtnText}>Add New Card</Text>
      </TouchableOpacity>

      <View style={styles.form}>
        <CardField
          postalCodeEnabled={false}
          placeholder={{
            number: '4242 4242 4242 4242',
          }}
          cardStyle={{
            backgroundColor: '#FFFFFF',
            textColor: '#000000',
          }}
          style={{
            width: '100%',
            height: 50,
            marginVertical: 10,
          }}
          onCardChange={cardDetails => {
            // Optionally handle card details changes
          }}
        />
      </View>
        <TouchableOpacity disabled={processing} style={[styles.payButton, processing && styles.disabledButton]} onPress={handlePay}>
          {processing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.payButtonText}>Pay Rs. {total.toLocaleString()}</Text>
          )}
        </TouchableOpacity>
    </ScrollView>
  );
};

export default CheckoutScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#faf3e0', // warm marketplace vibe
  },
  cardContainer: {
    backgroundColor: '#4a148c',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
  cardNumber: {
    color: '#fff',
    fontSize: 22,
    letterSpacing: 2,
    marginBottom: 15,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: '#ddd',
    fontSize: 12,
  },
  value: {
    color: '#fff',
    fontSize: 14,
    marginTop: 4,
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginBottom: 20,
    fontSize: 16,
    paddingVertical: 4,
  },
  payButton: {
    backgroundColor: '#ff7043',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10,
  },
  addCardBtn: {
    backgroundColor: '#4a90e2',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10,
  },
  addCardBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
