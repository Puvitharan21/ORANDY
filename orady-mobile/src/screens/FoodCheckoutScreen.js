import React, { useState, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, TextInput, Alert, Animated,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import GlassBg from '../components/GlassBg';
import { foodAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { G } from '../theme';

const PAYMENT_METHODS = ['Cash on Delivery', 'Card'];

function AnimBtn({ style, onPress, children, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <TouchableOpacity
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start()}
      onPress={onPress} activeOpacity={1} disabled={disabled}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

export default function FoodCheckoutScreen({ route, navigation }) {
  const { restaurant, cartItems, totalAmount } = route.params;
  const { user } = useAuth();

  const [address,  setAddress]  = useState('');
  const [phone,    setPhone]    = useState(user?.phone || '');
  const [payment,  setPayment]  = useState('Cash on Delivery');
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(null); // { orderId }

  const handlePlaceOrder = async () => {
    if (!address.trim()) { Alert.alert('Missing', 'Please enter your delivery address.'); return; }
    if (!phone.trim())   { Alert.alert('Missing', 'Please enter your phone number.'); return; }

    setLoading(true);
    try {
      const res = await foodAPI.createOrder({
        user_id:          user.id,
        restaurant_id:    restaurant.id,
        total_amount:     totalAmount,
        payment_method:   payment,
        delivery_address: address.trim(),
        phone:            phone.trim(),
        items: cartItems.map(i => ({ id: i.id, quantity: i.quantity, price: i.price })),
      });
      setSuccess({ orderId: res.data.orderId });
    } catch (e) {
      Alert.alert('Order Failed', e.response?.data?.error || 'Unable to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Success state ─────────────────────────────────────────────────────── */
  if (success) {
    return (
      <GlassBg>
        <SafeAreaView style={s.safe}>
          <View style={s.successWrap}>
            <View style={s.successIconWrap}>
              <Feather name="check" size={40} color={G.white} />
            </View>
            <Text style={s.successTitle}>Order Placed!</Text>
            <Text style={s.successDesc}>
              Your order from {restaurant.name} has been placed.{'\n'}
              Order #{success.orderId} · Est. delivery: 20-35 min
            </Text>
            <AnimBtn style={s.doneBtn} onPress={() => navigation.navigate('Food')}>
              <Text style={s.doneBtnText}>Back to Food</Text>
              <Feather name="arrow-right" size={17} color={G.white} style={{ marginLeft: 8 }} />
            </AnimBtn>
            <AnimBtn style={s.trackBtn} onPress={() => navigation.navigate('Profile')}>
              <Text style={s.trackBtnText}>View Order History</Text>
            </AnimBtn>
          </View>
        </SafeAreaView>
      </GlassBg>
    );
  }

  /* ── Checkout form ─────────────────────────────────────────────────────── */
  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>

          {/* Header */}
          <View style={s.header}>
            <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
              <Feather name="arrow-left" size={20} color={G.dark} />
            </TouchableOpacity>
            <View>
              <Text style={s.headerLg}>Checkout</Text>
              <Text style={s.headerSm}>{restaurant.name}</Text>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={s.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >

            {/* Order Summary */}
            <Text style={s.sectionTitle}>Order Summary</Text>
            <BlurView intensity={70} tint="light" style={s.summaryCard}>
              {cartItems.map((item, i) => (
                <View key={item.id} style={[s.summaryRow, i < cartItems.length - 1 && s.summaryRowBorder]}>
                  <View style={s.qtyBadge}><Text style={s.qtyText}>{item.quantity}×</Text></View>
                  <Text style={s.itemName}>{item.name}</Text>
                  <Text style={s.itemSubTotal}>
                    Rs. {(Number(item.price) * item.quantity).toLocaleString()}
                  </Text>
                </View>
              ))}
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>Total</Text>
                <Text style={s.totalValue}>Rs. {totalAmount.toLocaleString()}</Text>
              </View>
            </BlurView>

            {/* Delivery Address */}
            <Text style={s.sectionTitle}>Delivery Details</Text>
            <BlurView intensity={70} tint="light" style={s.formCard}>

              <View style={s.field}>
                <Text style={s.label}>Delivery Address</Text>
                <View style={s.inputWrap}>
                  <Feather name="map-pin" size={15} color={G.light} style={{ marginRight: 10 }} />
                  <TextInput
                    style={s.input}
                    placeholder="Enter your delivery address"
                    placeholderTextColor={G.light}
                    value={address}
                    onChangeText={setAddress}
                  />
                </View>
              </View>

              <View style={s.field}>
                <Text style={s.label}>Phone Number</Text>
                <View style={s.inputWrap}>
                  <Feather name="phone" size={15} color={G.light} style={{ marginRight: 10 }} />
                  <TextInput
                    style={s.input}
                    placeholder="Your contact number"
                    placeholderTextColor={G.light}
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>
            </BlurView>

            {/* Payment */}
            <Text style={s.sectionTitle}>Payment Method</Text>
            <View style={s.paymentRow}>
              {PAYMENT_METHODS.map(m => (
                <TouchableOpacity
                  key={m}
                  style={[s.payPill, payment === m && s.payPillActive]}
                  onPress={() => setPayment(m)}
                  activeOpacity={0.8}
                >
                  <Feather
                    name={m === 'Cash on Delivery' ? 'dollar-sign' : 'credit-card'}
                    size={15}
                    color={payment === m ? G.white : G.dark}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[s.payText, payment === m && s.payTextActive]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Place Order CTA */}
            <AnimBtn
              style={[s.orderBtn, loading && { opacity: 0.55 }]}
              onPress={handlePlaceOrder}
              disabled={loading}
            >
              <Text style={s.orderBtnText}>
                {loading ? 'Placing Order…' : `Place Order · Rs. ${totalAmount.toLocaleString()}`}
              </Text>
              {!loading && <Feather name="arrow-right" size={18} color={G.white} style={{ marginLeft: 8 }} />}
            </AnimBtn>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GlassBg>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1 },
  scroll: { padding: 20, paddingBottom: 120 },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.5)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
  },
  headerLg: { fontSize: 22, fontWeight: '800', color: G.black, letterSpacing: -0.3 },
  headerSm: { fontSize: 12, color: G.light, fontWeight: '500' },

  sectionTitle: { fontSize: 14, fontWeight: '800', color: G.black, marginBottom: 10, letterSpacing: -0.2 },

  summaryCard: {
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 24, padding: 18, marginBottom: 22,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden',
    ...G.shadowSm,
  },
  summaryRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  summaryRowBorder: { borderBottomWidth: 1, borderBottomColor: G.border },
  qtyBadge:  {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: G.bg, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: G.border,
  },
  qtyText:   { fontSize: 11, fontWeight: '800', color: G.dark },
  itemName:  { flex: 1, fontSize: 14, fontWeight: '600', color: G.dark },
  itemSubTotal: { fontSize: 14, fontWeight: '800', color: G.black },
  totalRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, marginTop: 4 },
  totalLabel:{ fontSize: 13, fontWeight: '700', color: G.mid, textTransform: 'uppercase', letterSpacing: 0.5 },
  totalValue:{ fontSize: 20, fontWeight: '900', color: G.black },

  formCard: {
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 24, padding: 18, marginBottom: 22,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden',
    ...G.shadowSm,
  },
  field:    { marginBottom: 14 },
  label:    { fontSize: 11, fontWeight: '700', color: G.dark, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' },
  inputWrap:{
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: 14, paddingVertical: 4,
  },
  input: { flex: 1, fontSize: 14, color: G.dark, paddingVertical: 12, fontWeight: '500' },

  paymentRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  payPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 16, paddingVertical: 14,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
  },
  payPillActive: { backgroundColor: 'rgba(24,25,28,0.85)', borderColor: 'rgba(255,255,255,0.2)' },
  payText:       { fontSize: 13, fontWeight: '700', color: G.dark },
  payTextActive: { color: G.white },

  orderBtn: {
    backgroundColor: 'rgba(24,25,28,0.85)', borderRadius: 24, paddingVertical: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)',
    ...G.shadowLg,
  },
  orderBtnText: { color: G.white, fontSize: 16, fontWeight: '800' },

  successWrap:    { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  successIconWrap:{
    width: 90, height: 90, borderRadius: 26, backgroundColor: G.black,
    justifyContent: 'center', alignItems: 'center', marginBottom: 24,
    ...G.shadowDark,
  },
  successTitle: { fontSize: 28, fontWeight: '800', color: G.black, marginBottom: 12 },
  successDesc:  { fontSize: 14, color: G.mid, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  doneBtn: {
    backgroundColor: G.black, borderRadius: 16, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    width: '100%', marginBottom: 12,
    ...G.shadowDark,
  },
  doneBtnText: { color: G.white, fontSize: 16, fontWeight: '800' },
  trackBtn: {
    borderRadius: 16, borderWidth: 1.5, borderColor: G.border,
    paddingVertical: 15, alignItems: 'center', width: '100%',
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  trackBtnText: { fontSize: 15, fontWeight: '700', color: G.dark },
});
