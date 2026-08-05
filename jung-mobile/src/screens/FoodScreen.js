import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Alert
} from 'react-native';
import { foodAPI } from '../services/api';

const FoodScreen = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFoodData();
  }, []);

  const fetchFoodData = async () => {
    try {
      const res = await foodAPI.getRestaurants();
      if (res.data && res.data.restaurants) {
        setRestaurants(res.data.restaurants);
      } else {
        // Fallback sample data if backend DB food table is empty
        setRestaurants([
          { id: 1, name: 'Spicy Burger House', category: 'Fast Food', rating: 4.8, deliveryTime: '20-30 min', price: 'Rs. 750' },
          { id: 2, name: 'Ceylon Rice & Curry', category: 'Local Cuisine', rating: 4.9, deliveryTime: '15-25 min', price: 'Rs. 450' },
          { id: 3, name: 'Italian Pizza Hub', category: 'Italian', rating: 4.7, deliveryTime: '30-40 min', price: 'Rs. 1,200' },
          { id: 4, name: 'Fresh Juice Bar', category: 'Beverages', rating: 4.9, deliveryTime: '10-20 min', price: 'Rs. 300' },
        ]);
      }
    } catch (e) {
      // Sample data on network delay
      setRestaurants([
        { id: 1, name: 'Spicy Burger House', category: 'Fast Food', rating: 4.8, deliveryTime: '20-30 min', price: 'Rs. 750' },
        { id: 2, name: 'Ceylon Rice & Curry', category: 'Local Cuisine', rating: 4.9, deliveryTime: '15-25 min', price: 'Rs. 450' },
        { id: 3, name: 'Italian Pizza Hub', category: 'Italian', rating: 4.7, deliveryTime: '30-40 min', price: 'Rs. 1,200' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = (item) => {
    Alert.alert('Order Item', `Would you like to order ${item.name} (${item.price})?`, [
      { text: 'Order Now', onPress: () => Alert.alert('Success!', `Your order for ${item.name} has been placed.`) },
      { text: 'Cancel', style: 'cancel' }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Food Delivery</Text>
        <Text style={styles.headerSub}>Delicious meals delivered right to your door</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Category Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          {['All', 'Fast Food', 'Sri Lankan', 'Pizza', 'Beverages', 'Desserts'].map((cat, idx) => (
            <TouchableOpacity key={idx} style={[styles.catPill, idx === 0 && styles.catPillActive]}>
              <Text style={[styles.catText, idx === 0 && styles.catTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Popular Restaurants</Text>
        {restaurants.map((item) => (
          <TouchableOpacity key={item.id} style={styles.card} onPress={() => handleOrder(item)}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.restaurantName}>{item.name}</Text>
                <Text style={styles.categoryText}>{item.category}</Text>
              </View>
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>⭐ {item.rating}</Text>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.timeText}>⏱️ {item.deliveryTime}</Text>
              <Text style={styles.priceText}>{item.price}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#E65100',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerSub: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
  scrollContent: {
    padding: 20,
  },
  catScroll: {
    marginBottom: 20,
  },
  catPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  catPillActive: {
    backgroundColor: '#E65100',
    borderColor: '#E65100',
  },
  catText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  catTextActive: {
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  categoryText: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  ratingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  timeText: {
    fontSize: 13,
    color: '#64748B',
  },
  priceText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E65100',
  },
});

export default FoodScreen;
