import React, { useState, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, TextInput, Alert, Animated,
  KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import GlassBg from '../components/GlassBg';
import { roomsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { G } from '../theme';

const getImgUrl = (p) => {
  if (!p) return null;
  return p.startsWith('http') ? p : `http://192.168.8.119:5000${p.startsWith('/') ? '' : '/'}${p}`;
};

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

export default function RoomDetailScreen({ route, navigation }) {
  const { room } = route.params;
  const { user } = useAuth();

  const [guestName,  setGuestName]  = useState(user?.name || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [checkIn,    setCheckIn]    = useState('');
  const [loading,    setLoading]    = useState(false);
  const [success,    setSuccess]    = useState(null); // { bookingId }
  const [showForm,   setShowForm]   = useState(false);

  // Parse amenities (stored as JSON string in DB or already an array)
  let amenities = [];
  try {
    amenities = Array.isArray(room.amenities)
      ? room.amenities
      : (room.amenities ? JSON.parse(room.amenities) : []);
  } catch { amenities = []; }

  // Parse images similarly
  let images = [];
  try {
    images = Array.isArray(room.images)
      ? room.images
      : (room.images ? JSON.parse(room.images) : []);
  } catch { images = []; }

  const handleBook = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please log in to book a room.', [
        { text: 'Login', onPress: () => navigation.navigate('RoleSelection', { nextScreen: 'Login' }) },
        { text: 'Cancel', style: 'cancel' },
      ]); return;
    }
    if (!guestName.trim())  { Alert.alert('Missing', 'Please enter your name.');          return; }
    if (!guestPhone.trim()) { Alert.alert('Missing', 'Please enter your phone number.');  return; }
    if (!checkIn.trim())    { Alert.alert('Missing', 'Please enter a check-in date.'); return; }

    setLoading(true);
    try {
      const res = await roomsAPI.createBooking({
        partner_id:  room.partner_id,
        room_id:     room.id,
        guest_name:  guestName.trim(),
        guest_phone: guestPhone.trim(),
        check_in:    checkIn.trim(),
        total_price: room.price_per_month || 0,
      });
      setSuccess({ bookingId: res.data.bookingId });
    } catch (e) {
      Alert.alert('Booking Failed', e.response?.data?.error || 'Unable to send booking request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Success ─────────────────────────────────────────────────────────── */
  if (success) {
    return (
      <GlassBg>
        <SafeAreaView style={s.safe}>
          <View style={s.successWrap}>
            <View style={s.successIcon}>
              <Feather name="check" size={40} color={G.white} />
            </View>
            <Text style={s.successTitle}>Booking Sent!</Text>
            <Text style={s.successDesc}>
              Your booking request for "{room.title}" has been sent.{'\n'}
              The property manager will contact you on {guestPhone}.
            </Text>
            <AnimBtn style={s.doneBtn} onPress={() => navigation.navigate('Rooms')}>
              <Text style={s.doneBtnText}>Browse More Rooms</Text>
              <Feather name="arrow-right" size={17} color={G.white} style={{ marginLeft: 8 }} />
            </AnimBtn>
          </View>
        </SafeAreaView>
      </GlassBg>
    );
  }

  /* ── Detail View ──────────────────────────────────────────────────────── */
  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={20} color={G.dark} />
          </TouchableOpacity>
          <Text style={s.headerTitle} numberOfLines={1}>Room Details</Text>
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            contentContainerStyle={s.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >

            {/* Image placeholder */}
            <View style={s.imgBox}>
              {images.length > 0 ? (
                <Image source={{ uri: getImgUrl(images[0]) }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
              ) : (
                <BlurView intensity={60} tint="light" style={[StyleSheet.absoluteFillObject, { justifyContent: 'center', alignItems: 'center' }]}>
                  <Feather name="image" size={44} color={G.light} />
                </BlurView>
              )}
              {room.verified && (
                <View style={s.verifiedBadge}>
                  <Feather name="check-circle" size={12} color={G.white} style={{ marginRight: 4 }} />
                  <Text style={s.verifiedText}>Verified</Text>
                </View>
              )}
            </View>

            {/* Main info */}
            <BlurView intensity={70} tint="light" style={s.infoCard}>
              <View style={s.infoTop}>
                <View style={s.typePill}>
                  <Text style={s.typeText}>{room.room_type || room.type || 'Room'}</Text>
                </View>
                <Text style={s.price}>
                  Rs. {Number(room.price_per_month || 0).toLocaleString()} / mo
                </Text>
              </View>

              <Text style={s.roomTitle}>{room.title}</Text>

              <View style={s.locRow}>
                <Feather name="map-pin" size={13} color={G.light} style={{ marginRight: 5 }} />
                <Text style={s.locText}>{room.location_name || room.address || room.location || ''}</Text>
              </View>

              {!!room.description && (
                <Text style={s.desc}>{room.description}</Text>
              )}

              {/* Amenities */}
              {amenities.length > 0 && (
                <View style={s.amenWrap}>
                  <Text style={s.amenTitle}>Amenities</Text>
                  <View style={s.amenGrid}>
                    {amenities.map((a, i) => (
                      <View key={i} style={s.amenPill}>
                        <Feather name="check" size={11} color={G.dark} style={{ marginRight: 4 }} />
                        <Text style={s.amenText}>{a}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Owner contact */}
              {(room.owner_name || room.owner_phone) && (
                <View style={s.ownerRow}>
                  <View style={s.ownerIcon}>
                    <Feather name="user" size={16} color={G.dark} />
                  </View>
                  <View>
                    <Text style={s.ownerName}>{room.owner_name || 'Property Manager'}</Text>
                    {!!room.owner_phone && (
                      <Text style={s.ownerPhone}>{room.owner_phone}</Text>
                    )}
                  </View>
                </View>
              )}
            </BlurView>

            {/* Booking form toggle */}
            {!showForm ? (
              <AnimBtn style={s.bookBtn} onPress={() => {
                if (!user) {
                  Alert.alert('Login Required', 'Please log in to book a room.', [
                    { text: 'Login', onPress: () => navigation.navigate('RoleSelection', { nextScreen: 'Login' }) },
                    { text: 'Cancel', style: 'cancel' },
                  ]); return;
                }
                setShowForm(true);
              }}>
                <Text style={s.bookBtnText}>Book Inspection / Reserve</Text>
                <Feather name="arrow-right" size={16} color={G.white} style={{ marginLeft: 8 }} />
              </AnimBtn>
            ) : (
              <BlurView intensity={70} tint="light" style={s.formCard}>
                <Text style={s.formTitle}>Booking Request</Text>

                {[
                  { label: 'Your Name',     value: guestName,  setter: setGuestName,  placeholder: 'Full name',           keyboard: 'default' },
                  { label: 'Phone Number',  value: guestPhone, setter: setGuestPhone, placeholder: 'Contact number',      keyboard: 'phone-pad' },
                  { label: 'Check-in Date', value: checkIn,    setter: setCheckIn,    placeholder: 'e.g. 2026-09-01',     keyboard: 'default' },
                ].map(f => (
                  <View key={f.label} style={s.field}>
                    <Text style={s.fieldLabel}>{f.label}</Text>
                    <View style={s.inputWrap}>
                      <TextInput
                        style={s.input}
                        placeholder={f.placeholder}
                        placeholderTextColor={G.light}
                        value={f.value}
                        onChangeText={f.setter}
                        keyboardType={f.keyboard}
                      />
                    </View>
                  </View>
                ))}

                <View style={s.formBtnRow}>
                  <TouchableOpacity
                    style={s.cancelBtn}
                    onPress={() => setShowForm(false)}
                  >
                    <Text style={s.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <AnimBtn
                    style={[s.confirmBtn, loading && { opacity: 0.55 }]}
                    onPress={handleBook}
                    disabled={loading}
                  >
                    <Text style={s.confirmBtnText}>
                      {loading ? 'Sending…' : 'Confirm Booking'}
                    </Text>
                  </AnimBtn>
                </View>
              </BlurView>
            )}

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
  headerTitle: { fontSize: 20, fontWeight: '800', color: G.black },

  imgBox: {
    height: 200, borderRadius: 28, marginBottom: 16, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center', alignItems: 'center', position: 'relative',
  },
  verifiedBadge: {
    position: 'absolute', top: 14, right: 14,
    backgroundColor: G.black, paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 10, flexDirection: 'row', alignItems: 'center',
  },
  verifiedText: { color: G.white, fontSize: 11, fontWeight: '700' },

  infoCard: {
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, padding: 20, marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden',
    ...G.shadowMd,
  },
  infoTop:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  typePill: { backgroundColor: G.bg, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: G.border },
  typeText: { fontSize: 12, fontWeight: '700', color: G.dark },
  price:    { fontSize: 18, fontWeight: '900', color: G.black },

  roomTitle: { fontSize: 17, fontWeight: '700', color: G.dark, marginBottom: 8, lineHeight: 24 },
  locRow:    { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  locText:   { fontSize: 13, color: G.light, fontWeight: '500' },
  desc:      { fontSize: 13, color: G.mid, lineHeight: 20, marginBottom: 14 },

  amenWrap:  { marginBottom: 14 },
  amenTitle: { fontSize: 12, fontWeight: '700', color: G.dark, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  amenGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenPill:  {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: G.bg, paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 10, borderWidth: 1, borderColor: G.border,
  },
  amenText:  { fontSize: 12, fontWeight: '600', color: G.mid },

  ownerRow:  { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: G.border },
  ownerIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: G.bg, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: G.border },
  ownerName: { fontSize: 14, fontWeight: '700', color: G.dark },
  ownerPhone:{ fontSize: 12, color: G.light, fontWeight: '500' },

  bookBtn: {
    backgroundColor: 'rgba(24,25,28,0.85)', borderRadius: 24, paddingVertical: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)', marginBottom: 16,
    ...G.shadowLg,
  },
  bookBtnText: { color: G.white, fontSize: 16, fontWeight: '800' },

  formCard: {
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, padding: 20, marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden',
    ...G.shadowSm,
  },
  formTitle: { fontSize: 17, fontWeight: '800', color: G.black, marginBottom: 16 },
  field:     { marginBottom: 14 },
  fieldLabel:{ fontSize: 11, fontWeight: '700', color: G.dark, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: 14,
  },
  input:     { flex: 1, fontSize: 14, color: G.dark, paddingVertical: 13, fontWeight: '500' },

  formBtnRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  cancelBtn: {
    flex: 1, borderRadius: 14, borderWidth: 1, borderColor: G.border,
    paddingVertical: 14, alignItems: 'center', backgroundColor: G.bg,
  },
  cancelBtnText: { fontSize: 14, fontWeight: '700', color: G.dark },
  confirmBtn:  {
    flex: 2, backgroundColor: G.black, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center', justifyContent: 'center',
  },
  confirmBtnText: { color: G.white, fontSize: 14, fontWeight: '800' },

  successWrap:  { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  successIcon:  {
    width: 90, height: 90, borderRadius: 26, backgroundColor: G.black,
    justifyContent: 'center', alignItems: 'center', marginBottom: 24,
    ...G.shadowDark,
  },
  successTitle: { fontSize: 28, fontWeight: '800', color: G.black, marginBottom: 12 },
  successDesc:  { fontSize: 14, color: G.mid, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  doneBtn:      {
    backgroundColor: G.black, borderRadius: 16, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    width: '100%', ...G.shadowDark,
  },
  doneBtnText:  { color: G.white, fontSize: 16, fontWeight: '800' },
});
