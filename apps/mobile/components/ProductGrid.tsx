import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity, FlatList } from 'react-native';
import { Colors } from '../src/constants/Colors';

export interface Product {
  id: string;
  title: string;
  image?: string;
  imageUrl?: string;
  price: number;
  oldPrice?: number;
  store?: string;
  category?: string;
}

interface ProductGridProps {
  offers: Product[];
}

const { width } = Dimensions.get('window');
const CARD_MARGIN = 8;
const CARD_WIDTH = (width - 32 - CARD_MARGIN * 2) / 2; // 2 columns with total horizontal padding

export default function ProductGrid({ offers }: ProductGridProps) {
  // Simple utility to get sale price (mirroring HomeScreen logic)
  const getSalePrice = (item: any): number => {
    if (item.newPrice && item.newPrice > 0) return item.newPrice;
    if (item.price && item.price > 0) return item.price;
    if (item.offerPrices && typeof item.offerPrices === 'object') {
      const prices = Object.values(item.offerPrices) as number[];
      const valid = prices.filter(p => p > 0);
      if (valid.length > 0) return Math.min(...valid);
    }
    if (item.oldPrice && item.oldPrice > 0) return Math.round(item.oldPrice * 0.85);
    return 0;
  };

  const renderItem = ({ item }: { item: Product }) => {
    return (
      <View style={styles.card}>
        <Image
          source={{ uri: item.image || item.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500' }}
          style={styles.cardImage}
        />
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.cardPrice}>Rs. {getSalePrice(item).toLocaleString()}</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={() => console.log('View', item.id)}>
            <Text style={styles.actionBtnText}>View</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <FlatList
      data={offers}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      numColumns={2}
      columnWrapperStyle={styles.columnWrapper}
      contentContainerStyle={styles.container}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: CARD_MARGIN,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    // subtle shadow for premium feel
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: CARD_WIDTH * 0.6,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter',
    color: Colors.text,
    marginBottom: 4,
  },
  cardPrice: {
    fontSize: 13,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 6,
  },
  actionBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 6,
    paddingVertical: 4,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontFamily: 'Inter',
    fontWeight: '600',
  },
});
