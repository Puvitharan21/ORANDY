import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, Animated, Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import GlassBg from '../components/GlassBg';
import { foodAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { G } from '../theme';

function AnimBtn({ style, onPress, children, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <TouchableOpacity
      onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 30 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start()}
      onPress={onPress} activeOpacity={1} disabled={disabled}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

export default function RestaurantDetailScreen({ route, navigation }) {
  const { restaurant } = route.params;
  const { user } = useAuth();

  const [menu,    setMenu]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart,    setCart]    = useState({}); // { [itemId]: quantity }

  useEffect(() => { fetchMenu(); }, []);

  const fetchMenu = async () => {
    try {
      const res = await foodAPI.getMenu(restaurant.id);
      setMenu(Array.isArray(res.data) ? res.data : []);
    } catch { setMenu([]); }
    finally  { setLoading(false); }
  };

  // ── cart helpers ─────────────────────────────────────────────────────────
  const addItem    = (id) => setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const removeItem = (id) => setCart(c => {
    const qty = (c[id] || 0) - 1;
    if (qty <= 0) { const n = { ...c }; delete n[id]; return n; }
    return { ...c, [id]: qty };
  });

  const cartItems = menu
    .filter(i => cart[i.id] > 0)
    .map(i => ({ ...i, quantity: cart[i.id] }));

  const totalQty    = Object.values(cart).reduce((s, q) => s + q, 0);
  const totalAmount = cartItems.reduce((s, i) => s + Number(i.price) * i.quantity, 0);

  // ── group menu by category ────────────────────────────────────────────────
  const categories = [...new Set(menu.map(i => i.category || 'Other'))];

  const handleCheckout = () => {
    if (!user) {
      Alert.alert('Login Required', 'Please log in to add items to your cart.', [
        { text: 'Login', onPress: () => navigation.navigate('RoleSelection', { nextScreen: 'Login' }) },
        { text: 'Cancel', style: 'cancel' },
      ]); return;
    }
    navigation.navigate('FoodCheckout', {
      restaurant,
      cartItems,
      totalAmount,
    });
  };

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        {/* ── Header ── */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={20} color={G.dark} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={s.restName} numberOfLines={1}>{restaurant.name}</Text>
            <Text style={s.restSub}>{restaurant.cuisine_type || restaurant.category || 'Restaurant'}</Text>
          </View>
          {totalQty > 0 && (
            <View style={s.cartBadge}>
              <Text style={s.cartBadgeText}>{totalQty}</Text>
            </View>
          )}
        </View>

        {/* ── Restaurant banner card ── */}
        <BlurView intensity={70} tint="light" style={s.bannerCard}>
          <View style={s.bannerImgBox}>
            <Feather name="coffee" size={40} color={G.light} />
          </View>
          <View style={s.bannerInfo}>
            <View style={s.ratingRow}>
              <Feather name="star" size={13} color={G.dark} style={{ marginRight: 4 }} />
              <Text style={s.ratingVal}>{restaurant.rating || '4.5'}</Text>
              <Text style={s.dot}>·</Text>
              <Feather name="clock" size={12} color={G.light} style={{ marginRight: 4 }} />
              <Text style={s.deliveryTime}>{restaurant.delivery_time || '20-30 min'}</Text>
              <Text style={s.dot}>·</Text>
              <Text style={s.minOrder}>Min. Rs. {restaurant.min_order || '200'}</Text>
            </View>
            <Text style={s.restAddress} numberOfLines={1}>
              <Feather name="map-pin" size={11} color={G.light} /> {restaurant.address || 'Sri Lanka'}
            </Text>
          </View>
        </BlurView>

        {/* ── Menu ── */}
        <ScrollView
          contentContainerStyle={[s.scroll, totalQty > 0 && { paddingBottom: 140 }]}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <View style={s.centerState}>
              <Feather name="loader" size={28} color={G.light} />
              <Text style={s.stateText}>Loading menu…</Text>
            </View>
          ) : menu.length === 0 ? (
            <View style={s.centerState}>
              <Feather name="alert-circle" size={36} color={G.light} />
              <Text style={s.stateText}>No menu items available</Text>
            </View>
          ) : (
            categories.map(cat => {
              const items = menu.filter(i => (i.category || 'Other') === cat);
              return (
                <View key={cat} style={s.catSection}>
                  <Text style={s.catTitle}>{cat}</Text>
                  {items.map(item => {
                    const qty = cart[item.id] || 0;
                    return (
                      <BlurView key={item.id} intensity={60} tint="light" style={s.menuCard}>
                        <View style={s.menuImgBox}>
                          <Feather name="package" size={24} color={G.light} />
                        </View>
                        <View style={s.menuInfo}>
                          <Text style={s.itemName}>{item.name}</Text>
                          {!!item.description && (
                            <Text style={s.itemDesc} numberOfLines={2}>{item.description}</Text>
                          )}
                          <Text style={s.itemPrice}>Rs. {Number(item.price).toLocaleString()}</Text>
                        </View>
                        <View style={s.qtyControl}>
                          {qty === 0 ? (
                            <TouchableOpacity style={s.addBtn} onPress={() => addItem(item.id)}>
                              <Feather name="plus" size={16} color={G.white} />
                            </TouchableOpacity>
                          ) : (
                            <View style={s.qtyRow}>
                              <TouchableOpacity style={s.qtyBtn} onPress={() => removeItem(item.id)}>
                                <Feather name="minus" size={14} color={G.dark} />
                              </TouchableOpacity>
                              <Text style={s.qtyNum}>{qty}</Text>
                              <TouchableOpacity style={s.qtyBtn} onPress={() => addItem(item.id)}>
                                <Feather name="plus" size={14} color={G.dark} />
                              </TouchableOpacity>
                            </View>
                          )}
                        </View>
                      </BlurView>
                    );
                  })}
                </View>
              );
            })
          )}
        </ScrollView>

        {/* ── Floating Cart Bar ── */}
        {totalQty > 0 && (
          <View style={s.cartBar}>
            <BlurView intensity={80} tint="dark" style={s.cartBlur}>
              <View style={s.cartLeft}>
                <View style={s.cartCount}>
                  <Text style={s.cartCountText}>{totalQty}</Text>
                </View>
                <Text style={s.cartLabel}>items in cart</Text>
              </View>
              <Text style={s.cartTotal}>Rs. {totalAmount.toLocaleString()}</Text>
              <AnimBtn style={s.checkoutBtn} onPress={handleCheckout}>
                <Text style={s.checkoutText}>Checkout</Text>
                <Feather name="arrow-right" size={15} color={G.dark} style={{ marginLeft: 6 }} />
              </AnimBtn>
            </BlurView>
          </View>
        )}
      </SafeAreaView>
    </GlassBg>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1 },
  header:  {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.5)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
  },
  restName: { fontSize: 18, fontWeight: '800', color: G.black, letterSpacing: -0.3 },
  restSub:  { fontSize: 12, color: G.light, fontWeight: '500', marginTop: 1 },
  cartBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: G.black, justifyContent: 'center', alignItems: 'center',
  },
  cartBadgeText: { color: G.white, fontSize: 12, fontWeight: '800' },

  bannerCard: {
    marginHorizontal: 20, marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 24,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    overflow: 'hidden', flexDirection: 'row',
  },
  bannerImgBox: {
    width: 90, height: 90,
    backgroundColor: 'rgba(0,0,0,0.04)', justifyContent: 'center', alignItems: 'center',
  },
  bannerInfo: { flex: 1, padding: 14, justifyContent: 'center' },
  ratingRow:  { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  ratingVal:  { fontSize: 13, fontWeight: '800', color: G.dark },
  dot:        { color: G.border, marginHorizontal: 5, fontWeight: '700' },
  deliveryTime: { fontSize: 12, color: G.light, fontWeight: '500' },
  minOrder:   { fontSize: 12, color: G.light, fontWeight: '500' },
  restAddress: { fontSize: 11, color: G.light, fontWeight: '500' },

  scroll:   { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 120 },
  catSection: { marginBottom: 20 },
  catTitle: { fontSize: 14, fontWeight: '800', color: G.black, marginBottom: 10, letterSpacing: -0.2 },

  menuCard: {
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 20, marginBottom: 10,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    flexDirection: 'row', alignItems: 'center', overflow: 'hidden',
    ...G.shadowSm,
  },
  menuImgBox: {
    width: 72, height: 72,
    backgroundColor: 'rgba(0,0,0,0.03)', justifyContent: 'center', alignItems: 'center',
  },
  menuInfo: { flex: 1, paddingVertical: 12, paddingHorizontal: 12 },
  itemName: { fontSize: 14, fontWeight: '700', color: G.dark, marginBottom: 2 },
  itemDesc: { fontSize: 11, color: G.light, fontWeight: '400', marginBottom: 4, lineHeight: 15 },
  itemPrice:{ fontSize: 14, fontWeight: '800', color: G.black },

  qtyControl: { paddingRight: 14 },
  addBtn: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: G.black, justifyContent: 'center', alignItems: 'center',
  },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.07)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: G.border,
  },
  qtyNum: { fontSize: 15, fontWeight: '800', color: G.dark, minWidth: 18, textAlign: 'center' },

  centerState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  stateText:   { fontSize: 15, color: G.light, fontWeight: '500' },

  cartBar:  {
    position: 'absolute', bottom: 20, left: 20, right: 20,
  },
  cartBlur: {
    borderRadius: 28, paddingVertical: 14, paddingHorizontal: 18,
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  cartLeft:  { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  cartCount: {
    width: 26, height: 26, borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.18)', justifyContent: 'center', alignItems: 'center',
  },
  cartCountText: { color: G.white, fontSize: 12, fontWeight: '800' },
  cartLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '600' },
  cartTotal: { color: G.white, fontSize: 15, fontWeight: '800', marginRight: 14 },
  checkoutBtn: {
    backgroundColor: G.white, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10,
    flexDirection: 'row', alignItems: 'center',
  },
  checkoutText: { color: G.dark, fontSize: 14, fontWeight: '800' },
});
