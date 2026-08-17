import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, Alert, TextInput, Animated, Image
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import GlassBg from '../components/GlassBg';
import { roomsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

import { G } from '../theme';

const ROOM_TYPES = ['All', 'Single', 'Shared', 'Studio', 'Double'];

const FALLBACK = [
  { id: 1, title: 'Modern Single Room near Campus',  location: 'Colombo 07',          price: 'Rs. 18,000 / mo', type: 'Single', amenities: ['WiFi', 'AC', 'Attached Bath'],                    verified: true },
  { id: 2, title: 'Shared Twin Bed Apartment',        location: 'Kandy Road, Malabe',  price: 'Rs. 12,000 / mo', type: 'Shared', amenities: ['WiFi', 'Common Kitchen'],                        verified: true },
  { id: 3, title: 'Studio Boarding Room for Students',location: 'Peradeniya',          price: 'Rs. 22,000 / mo', type: 'Studio', amenities: ['WiFi', 'AC', 'Kitchenette', 'Parking'],          verified: false },
  { id: 4, title: 'Cozy Double Room with Garden View',location: 'Nugegoda, Colombo',   price: 'Rs. 25,000 / mo', type: 'Double', amenities: ['WiFi', 'AC', 'Attached Bath', 'TV'],             verified: true },
  { id: 5, title: 'Budget Student Hostel Room',       location: 'Moratuwa',            price: 'Rs. 8,500 / mo',  type: 'Shared', amenities: ['WiFi', 'Common Bath'],                          verified: true },
];

function PressCard({ children, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <TouchableOpacity
      onPressIn={() => Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 30 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start()}
      onPress={onPress} activeOpacity={1}
    >
      <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

export default function RoomsScreen({ navigation, route }) {
  const { user } = useAuth();
  const [rooms,       setRooms]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [activeType,  setActiveType]  = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [locations,   setLocations]   = useState([]);
  const defaultLoc = route?.params?.location && route.params.location !== 'Select University' ? route.params.location : 'Select Location';
  const [selectedLoc, setSelectedLoc] = useState(defaultLoc);
  const [showLocPicker, setShowLocPicker] = useState(false);

  useEffect(() => { fetchRooms(); }, []);

  const fetchRooms = async () => {
    try {
      const { configAPI } = await import('../services/api');
      const [roomsRes, locRes] = await Promise.all([
        roomsAPI.getRooms().catch(() => ({ data: [] })),
        configAPI.getLocations().catch(() => ({ data: [] }))
      ]);

      const list = Array.isArray(roomsRes.data) ? roomsRes.data : (roomsRes.data?.rooms || []);
      setRooms(list);

      if (Array.isArray(locRes.data) && locRes.data.length > 0) {
        setLocations(locRes.data.map(l => l.name));
      }
    } catch { setRooms([]); }
    finally  { setLoading(false); }
  };

  const filtered = rooms.filter(r => {
    const matchLoc    = selectedLoc === 'Select Location' || selectedLoc === 'Select University' || selectedLoc === 'All' || r.location === selectedLoc;
    const matchType   = activeType === 'All' || r.type === activeType;
    const matchSearch = !searchQuery.trim() ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchLoc && matchType && matchSearch;
  });

  const handleRoomPress = (room) => {
    if (!user) {
      Alert.alert('Login Required', 'Please log in to contact hosts.', [
        { text: 'Login', onPress: () => navigation.navigate('RoleSelection', { nextScreen: 'Login' }) },
        { text: 'Cancel', style: 'cancel' },
      ]); return;
    }
    navigation.navigate('RoomDetail', { room });
  };

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        <View style={s.header}>
          <View>
            <Text style={s.headerSm}>Discover</Text>
            <Text style={s.headerLg}>Rooms & Boarding</Text>
          </View>
          <View style={s.iconBtn}><Feather name="bell" size={18} color={G.dark} /></View>
        </View>

        {/* Location Picker */}
        {locations.length > 0 && (
          <View style={{ marginHorizontal: 20, marginBottom: 15, zIndex: 10 }}>
            <TouchableOpacity 
              style={[s.searchWrap, { marginHorizontal: 0, marginBottom: 0, height: 45, backgroundColor: G.white }]} 
              onPress={() => setShowLocPicker(!showLocPicker)}
              activeOpacity={0.8}
            >
              <Feather name="map-pin" size={15} color={G.primary} style={{ marginRight: 10 }} />
              <Text style={{ flex: 1, color: selectedLoc === 'Select Location' ? G.light : G.dark, fontSize: 14, fontWeight: '500' }}>
                {selectedLoc}
              </Text>
              <Feather name={showLocPicker ? "chevron-up" : "chevron-down"} size={16} color={G.light} />
            </TouchableOpacity>
            {showLocPicker && (
              <View style={{ 
                position: 'absolute', top: 52, left: 0, right: 0, 
                backgroundColor: G.white, borderRadius: 12, padding: 5,
                shadowColor: G.black, shadowOffset: { width: 0, height: 5 }, 
                shadowOpacity: 0.1, shadowRadius: 10, elevation: 10,
                maxHeight: 180, zIndex: 100
              }}>
                <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={true}>
                  {locations.map(loc => (
                    <TouchableOpacity 
                      key={loc} 
                      style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: G.bgLight }}
                      onPress={() => { setSelectedLoc(loc); setShowLocPicker(false); }}
                    >
                      <Text style={{ 
                        color: selectedLoc === loc ? G.primary : G.dark, 
                        fontWeight: selectedLoc === loc ? '600' : '400',
                        fontSize: 14
                      }}>
                        {loc}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        )}

        {/* Search */}
        <View style={s.searchWrap}>
          <Feather name="search" size={15} color={G.light} style={{ marginRight: 10 }} />
          <TextInput
            style={s.searchInput} placeholder="Search by location or title…"
            placeholderTextColor={G.light} value={searchQuery} onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Feather name="x-circle" size={16} color={G.light} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

          {/* Filter pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterScroll}>
            {ROOM_TYPES.map((type) => (
              <TouchableOpacity
                key={type} style={[s.pill, activeType === type && s.pillActive]}
                onPress={() => setActiveType(type)} activeOpacity={0.8}
              >
                <Text style={[s.pillText, activeType === type && s.pillTextActive]}>{type}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={s.countText}>{filtered.length} room{filtered.length !== 1 ? 's' : ''} available</Text>

          {loading ? (
            <View style={s.centerState}>
              <Feather name="loader" size={28} color={G.light} />
              <Text style={s.stateText}>Loading rooms…</Text>
            </View>
          ) : filtered.length === 0 ? (
            <View style={s.centerState}>
              <Feather name="search" size={40} color={G.light} />
              <Text style={s.stateText}>No rooms found</Text>
            </View>
          ) : (
            filtered.map((room) => {
              let imgs = [];
              try { imgs = Array.isArray(room.images) ? room.images : (room.images ? JSON.parse(room.images) : []); } catch {}
              const firstImg = imgs[0] ? (imgs[0].startsWith('http') ? imgs[0] : `http://192.168.8.119:5000${imgs[0].startsWith('/') ? '' : '/'}${imgs[0]}`) : null;
              
              return (
              <PressCard key={room.id} onPress={() => handleRoomPress(room)}>
                <BlurView intensity={70} tint="light" style={s.roomCard}>
                  {/* Image placeholder */}
                  <View style={s.imgBox}>
                    {firstImg ? (
                      <Image source={{ uri: firstImg }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                    ) : (
                      <Feather name="image" size={32} color={G.light} />
                    )}
                    {room.verified && (
                      <View style={s.verifiedBadge}>
                        <Feather name="check-circle" size={11} color={G.white} style={{ marginRight: 4 }} />
                        <Text style={s.verifiedText}>Verified</Text>
                      </View>
                    )}
                  </View>
                  <View style={s.cardBody}>
                    <View style={s.cardTop}>
                      <View style={s.typePill}><Text style={s.typeText}>{room.type}</Text></View>
                      <Text style={s.priceText}>{room.price}</Text>
                    </View>
                    <Text style={s.roomTitle}>{room.title}</Text>
                    <View style={s.locRow}>
                      <Feather name="map-pin" size={12} color={G.light} style={{ marginRight: 4 }} />
                      <Text style={s.locText}>{room.location}</Text>
                    </View>
                    {room.amenities?.length > 0 && (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.amenScroll}>
                        {room.amenities.map((a, i) => (
                          <View key={i} style={s.amenPill}>
                            <Text style={s.amenText}>{a}</Text>
                          </View>
                        ))}
                      </ScrollView>
                    )}
                    <TouchableOpacity style={s.bookBtn} onPress={() => handleRoomPress(room)} activeOpacity={0.85}>
                      <Text style={s.bookBtnText}>Book Inspection / Reserve</Text>
                      <Feather name="arrow-right" size={15} color={G.white} style={{ marginLeft: 6 }} />
                    </TouchableOpacity>
                  </View>
                </BlurView>
              </PressCard>
            ))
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
  iconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.45)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    ...G.shadowSm,
  },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)', marginHorizontal: 22, marginTop: 10, marginBottom: 0,
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: G.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 14, color: G.dark, fontWeight: '500' },
  filterScroll: { paddingTop: 16, paddingBottom: 8, gap: 8, flexDirection: 'row' },
  pill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)', paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 100, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
  },
  pillActive:    { backgroundColor: 'rgba(24, 25, 28, 0.85)', borderColor: 'rgba(255,255,255,0.2)' },
  pillText:      { fontSize: 13, fontWeight: '700', color: G.mid },
  pillTextActive: { color: G.white },
  countText:    { fontSize: 13, color: G.light, fontWeight: '600', marginBottom: 14 },
  centerState:  { alignItems: 'center', paddingVertical: 60, gap: 12 },
  stateText:    { fontSize: 15, color: G.light, fontWeight: '500' },
  roomCard: {
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, marginBottom: 20,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden',
    ...G.shadowMd,
  },
  imgBox: {
    height: 160, backgroundColor: 'rgba(0,0,0,0.03)',
    justifyContent: 'center', alignItems: 'center', position: 'relative',
  },
  verifiedBadge: {
    position: 'absolute', top: 12, right: 12,
    backgroundColor: G.black, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
    flexDirection: 'row', alignItems: 'center',
  },
  verifiedText: { color: G.white, fontSize: 11, fontWeight: '700' },
  cardBody:  { padding: 16 },
  cardTop:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  typePill:  { backgroundColor: G.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: G.border },
  typeText:  { fontSize: 12, fontWeight: '700', color: G.dark },
  priceText: { fontSize: 15, fontWeight: '900', color: G.black },
  roomTitle: { fontSize: 15, fontWeight: '700', color: G.dark, marginBottom: 6, lineHeight: 22 },
  locRow:    { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  locText:   { fontSize: 12, color: G.light, fontWeight: '500' },
  amenScroll: { gap: 6, flexDirection: 'row', marginBottom: 14 },
  amenPill:   { backgroundColor: G.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: G.border },
  amenText:   { fontSize: 11, fontWeight: '600', color: G.mid },
  bookBtn: {
    backgroundColor: G.black, borderRadius: 12, paddingVertical: 13,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
  },
  bookBtnText: { color: G.white, fontSize: 14, fontWeight: '800' },
});
