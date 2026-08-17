import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  TextInput, SafeAreaView, StatusBar, Alert, Animated, Image,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { foodAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BlurView } from 'expo-blur';
import GlassBg from '../components/GlassBg';

import { G } from '../theme';

const CATEGORIES = ['All', 'Fast Food', 'Sri Lankan', 'Pizza', 'Beverages', 'Desserts'];
const CAT_ICONS  = { 'All': 'grid', 'Fast Food': 'zap', 'Sri Lankan': 'flag', 'Pizza': 'circle', 'Beverages': 'droplet', 'Desserts': 'heart' };

const FALLBACK = [
  { id: 1, name: 'Spicy Burger House',    category: 'Fast Food',   rating: 4.8, deliveryTime: '20-30 min', price: 'Rs. 750',   tag: 'Popular' },
  { id: 2, name: 'Ceylon Rice & Curry',   category: 'Sri Lankan',  rating: 4.9, deliveryTime: '15-25 min', price: 'Rs. 450',   tag: 'Local Fav' },
  { id: 3, name: 'Italian Pizza Hub',     category: 'Pizza',       rating: 4.7, deliveryTime: '30-40 min', price: 'Rs. 1,200', tag: '' },
  { id: 4, name: 'Fresh Juice Bar',       category: 'Beverages',   rating: 4.9, deliveryTime: '10-20 min', price: 'Rs. 300',   tag: 'Healthy' },
  { id: 5, name: 'Sweet Delights Bakery', category: 'Desserts',    rating: 4.6, deliveryTime: '20-35 min', price: 'Rs. 550',   tag: '' },
  { id: 6, name: 'Colombo Kottu Palace',  category: 'Sri Lankan',  rating: 4.8, deliveryTime: '25-35 min', price: 'Rs. 380',   tag: 'Trending' },
];

function PressCard({ children, style, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <TouchableOpacity
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start()}
      onPress={onPress} activeOpacity={1} style={style}
    >
      <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

export default function FoodScreen({ navigation, route }) {
  const { user } = useAuth();
  const [restaurants,     setRestaurants]     = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [activeCategory,  setActiveCategory]  = useState('All');
  const [searchQuery,     setSearchQuery]     = useState(route?.params?.search || '');

  const [universities,    setUniversities]    = useState([]);
  const defaultLoc = route?.params?.location && route.params.location !== 'Select University' ? route.params.location : 'Select Location';
  const [selectedUni,     setSelectedUni]     = useState(defaultLoc);
  const [showUniPicker,   setShowUniPicker]   = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      // Dynamically import configAPI to avoid cyclic dependency issues if any
      const { configAPI } = await import('../services/api');
      const [foodRes, uniRes] = await Promise.all([
        foodAPI.getRestaurants().catch(() => ({ data: [] })),
        configAPI.getLocations().catch(() => ({ data: [] }))
      ]);

      const list = Array.isArray(foodRes.data) ? foodRes.data : (foodRes.data?.restaurants || []);
      setRestaurants(list);

      if (Array.isArray(uniRes.data) && uniRes.data.length > 0) {
        setUniversities(uniRes.data.map(u => u.name));
      }
    } catch { setRestaurants([]); }
    finally  { setLoading(false); }
  };

  const filtered = restaurants.filter(r => {
    const matchLoc  = selectedUni === 'Select Location' || selectedUni === 'Select University' || selectedUni === 'All' || r.location === selectedUni;
    const matchCat  = activeCategory === 'All' || r.category === activeCategory;
    const matchSearch = !searchQuery.trim() || r.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchLoc && matchCat && matchSearch;
  });

  const handleRestaurantPress = (item) => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to add items to cart.', [
        { text: 'Login', onPress: () => navigation.navigate('RoleSelection', { nextScreen: 'Login' }) },
        { text: 'Cancel', style: 'cancel' },
      ]); return;
    }
    navigation.navigate('RestaurantDetail', { restaurant: item });
  };

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.headerSm}>Discover</Text>
          <Text style={s.headerLg}>Food Delivery</Text>
        </View>
        <View style={s.headerActions}>
          <View style={s.iconBtn}><Feather name="bell" size={18} color={G.dark} /></View>
        </View>
      </View>

      {/* University Picker */}
      {universities.length > 0 && (
        <View style={{ marginHorizontal: 20, marginBottom: 15, zIndex: 10 }}>
          <TouchableOpacity 
            style={[s.searchWrap, { marginHorizontal: 0, marginBottom: 0, height: 45, backgroundColor: G.white }]} 
            onPress={() => setShowUniPicker(!showUniPicker)}
            activeOpacity={0.8}
          >
            <Feather name="map-pin" size={15} color={G.primary} style={{ marginRight: 10 }} />
            <Text style={{ flex: 1, color: selectedUni === 'Select Location' ? G.light : G.dark, fontSize: 14, fontWeight: '500' }}>
              {selectedUni}
            </Text>
            <Feather name={showUniPicker ? "chevron-up" : "chevron-down"} size={16} color={G.light} />
          </TouchableOpacity>
          {showUniPicker && (
            <View style={{ 
              position: 'absolute', top: 52, left: 0, right: 0, 
              backgroundColor: G.white, borderRadius: 12, padding: 5,
              shadowColor: G.black, shadowOffset: { width: 0, height: 5 }, 
              shadowOpacity: 0.1, shadowRadius: 10, elevation: 10,
              maxHeight: 180, zIndex: 100
            }}>
              <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={true}>
                {universities.map(uni => (
                  <TouchableOpacity 
                    key={uni} 
                    style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: G.bgLight }}
                    onPress={() => { setSelectedUni(uni); setShowUniPicker(false); }}
                  >
                    <Text style={{ 
                      color: selectedUni === uni ? G.primary : G.dark, 
                      fontWeight: selectedUni === uni ? '600' : '400',
                      fontSize: 14
                    }}>
                      {uni}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      )}

      {/* Search */}
      <View style={[s.searchWrap, { zIndex: 1 }]}>
        <Feather name="search" size={15} color={G.light} style={{ marginRight: 10 }} />
        <TextInput
          style={s.searchInput}
          placeholder="Search restaurants…"
          placeholderTextColor={G.light}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Feather name="x-circle" size={16} color={G.light} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Category pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catScroll}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[s.pill, activeCategory === cat && s.pillActive]}
              onPress={() => setActiveCategory(cat)}
              activeOpacity={0.8}
            >
              <Feather name={CAT_ICONS[cat] || 'circle'} size={13}
                color={activeCategory === cat ? G.white : G.mid} style={{ marginRight: 5 }} />
              <Text style={[s.pillText, activeCategory === cat && s.pillTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={s.sectionTitle}>
          {activeCategory === 'All' ? 'Popular Restaurants' : activeCategory} · {filtered.length} found
        </Text>

        {loading ? (
          <View style={s.centerState}>
            <Feather name="loader" size={28} color={G.light} />
            <Text style={s.stateText}>Loading restaurants…</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={s.centerState}>
            <Feather name="search" size={40} color={G.light} />
            <Text style={s.stateText}>No restaurants found</Text>
          </View>
        ) : (
          filtered.map((item) => {
            const imgUrl = item.partner_avatar ? (item.partner_avatar.startsWith('http') ? item.partner_avatar : `http://192.168.8.119:5000${item.partner_avatar.startsWith('/') ? '' : '/'}${item.partner_avatar}`) : null;
            return (
            <PressCard key={item.id} onPress={() => handleRestaurantPress(item)}>
              <BlurView intensity={70} tint="light" style={s.card}>
                {/* Placeholder image area */}
                <View style={s.cardImg}>
                  {imgUrl ? (
                    <Image source={{ uri: imgUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                  ) : (
                    <Feather name="coffee" size={34} color={G.light} />
                  )}
                  {!!item.tag && (
                    <View style={s.tagBadge}>
                      <Text style={s.tagText}>{item.tag}</Text>
                    </View>
                  )}
                </View>
                <View style={s.cardBody}>
                  <View style={s.cardTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.restName}>{item.name}</Text>
                      <Text style={s.restCat}>{item.category}</Text>
                    </View>
                    <View style={s.ratingBadge}>
                      <Feather name="star" size={11} color={G.dark} style={{ marginRight: 3 }} />
                      <Text style={s.ratingText}>{item.rating}</Text>
                    </View>
                  </View>
                  <View style={s.cardFooter}>
                    <View style={s.metaRow}>
                      <Feather name="clock" size={12} color={G.light} style={{ marginRight: 4 }} />
                      <Text style={s.metaText}>{item.deliveryTime}</Text>
                      <Text style={s.dot}>·</Text>
                      <Text style={s.priceText}>From {item.price}</Text>
                    </View>
                    <TouchableOpacity style={s.orderBtn} onPress={() => handleRestaurantPress(item)}>
                      <Text style={s.orderBtnText}>Order</Text>
                      <Feather name="arrow-right" size={13} color={G.white} style={{ marginLeft: 4 }} />
                    </TouchableOpacity>
                  </View>
                </View>
              </BlurView>
            </PressCard>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  </GlassBg>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1 },
  scroll: { padding: 20, paddingBottom: 120 },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 22, paddingTop: 20, paddingBottom: 8,
  },
  headerSm: { fontSize: 12, color: G.light, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 2 },
  headerLg: { fontSize: 24, fontWeight: '800', color: G.black, letterSpacing: -0.5 },
  headerActions: { flexDirection: 'row', gap: 10 },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.45)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    ...G.shadowSm,
  },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.45)', marginHorizontal: 22, marginTop: 10, marginBottom: 0,
    borderRadius: 24, paddingHorizontal: 16, paddingVertical: 14,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    ...G.shadowSm,
  },
  searchInput: { flex: 1, fontSize: 14, color: G.dark, fontWeight: '500' },
  catScroll:   { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8, gap: 8, flexDirection: 'row' },
  pill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)', paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 100, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
  },
  pillActive:    { backgroundColor: 'rgba(24, 25, 28, 0.85)', borderColor: 'rgba(255,255,255,0.2)' },
  pillText:      { fontSize: 13, fontWeight: '700', color: G.mid },
  pillTextActive: { color: G.white },
  sectionTitle:  { fontSize: 16, fontWeight: '800', color: G.black, marginBottom: 14, letterSpacing: -0.2 },
  centerState:   { alignItems: 'center', paddingVertical: 60, gap: 12 },
  stateText:     { fontSize: 15, color: G.light, fontWeight: '500' },
  card: {
    backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 28, marginBottom: 14,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    overflow: 'hidden',
    ...G.shadowMd,
  },
  cardImg: {
    height: 110, backgroundColor: 'rgba(0,0,0,0.03)',
    justifyContent: 'center', alignItems: 'center', position: 'relative',
  },
  tagBadge: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: G.black, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
  },
  tagText:   { color: G.white, fontSize: 11, fontWeight: '800' },
  cardBody:  { padding: 16 },
  cardTop:   { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  restName:  { fontSize: 16, fontWeight: '800', color: G.dark, marginBottom: 3 },
  restCat:   { fontSize: 12, color: G.light, fontWeight: '500' },
  ratingBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)',
  },
  ratingText: { fontSize: 12, fontWeight: '700', color: G.dark },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: G.border, paddingTop: 12 },
  metaRow:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText:   { fontSize: 12, color: G.light, fontWeight: '500' },
  dot:        { color: G.border, fontWeight: '700', fontSize: 14 },
  priceText:  { fontSize: 12, fontWeight: '700', color: G.dark },
  orderBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(24, 25, 28, 0.85)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 18,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)'
  },
  orderBtnText: { color: G.white, fontSize: 13, fontWeight: '700' },
});
