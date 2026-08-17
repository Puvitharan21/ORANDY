import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  TextInput, SafeAreaView, StatusBar, Dimensions, Animated, Image,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useAuth } from '../context/AuthContext';
import GlassBg from '../components/GlassBg';
import { configAPI, foodAPI, roomsAPI, ridesAPI } from '../services/api';

const { width } = Dimensions.get('window');

import { G } from '../theme';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const SERVICES = [
  { id: 'Rides', label: 'Rides',  feather: 'navigation', screen: 'Rides', desc: 'Book a ride' },
  { id: 'Food',  label: 'Food',   feather: 'coffee',     screen: 'Food',  desc: 'Order meals' },
  { id: 'Rooms', label: 'Rooms',  feather: 'grid',       screen: 'Rooms', desc: 'Find a stay' },
];

/* Animated press scale helper */
function PressCard({ children, style, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn  = () => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 30 }).start();
  const onOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 20 }).start();
  return (
    <TouchableOpacity
      onPressIn={onIn} onPressOut={onOut} onPress={onPress}
      activeOpacity={1} style={style}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  
  // Dashboard state
  const [locations, setLocations] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState('Select University');
  const [showLocPicker, setShowLocPicker] = useState(false);
  
  const [restaurants, setRestaurants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    // Fetch only locations on initial mount to keep load time fast
    configAPI.getLocations().then(res => {
      if (Array.isArray(res.data)) setLocations(res.data.map(l => l.name));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    // Lazy load the heavy data only when a university is actually selected
    if (selectedLoc !== 'Select University' && !dataLoaded) {
      Promise.all([
        foodAPI.getRestaurants().catch(() => ({ data: [] })),
        roomsAPI.getRooms().catch(() => ({ data: [] })),
        ridesAPI.getVehicleTypes().catch(() => ({ data: [] }))
      ]).then(([foodRes, roomsRes, ridesRes]) => {
        if (Array.isArray(foodRes.data)) setRestaurants(foodRes.data);
        else if (foodRes.data?.restaurants) setRestaurants(foodRes.data.restaurants);
        
        if (Array.isArray(roomsRes.data)) setRooms(roomsRes.data);
        else if (roomsRes.data?.rooms) setRooms(roomsRes.data.rooms);
        
        if (Array.isArray(ridesRes.data)) setVehicles(ridesRes.data);
        setDataLoaded(true);
      });
    }
  }, [selectedLoc, dataLoaded]);

  const name = user ? (user.name || user.email?.split('@')[0] || 'there') : 'Welcome';
  const go   = (s, params = {}) => { 
    if (!user) { navigation.navigate('RoleSelection', { nextScreen: 'Login' }); return; } 
    navigation.navigate(s, params); 
  };

  const filteredRestaurants = restaurants.filter(r => selectedLoc === 'Select University' || r.location === selectedLoc);
  const filteredRooms = rooms.filter(r => selectedLoc === 'Select University' || r.location === selectedLoc);


  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* ── TOP BAR ───────────────────────── */}
        <View style={s.topBar}>
          <View>
            <Text style={s.greetSm}>{getGreeting()}</Text>
            <Text style={s.greetLg}>{name} 👋</Text>
          </View>
          <TouchableOpacity style={s.bellBtn}>
            <Feather name="bell" size={19} color={G.dark} />
          </TouchableOpacity>
        </View>

        {/* ── SEARCH ────────────────────────── */}
        <View style={s.searchWrap}>
          <Feather name="search" size={15} color={G.light} style={{ marginRight: 10 }} />
          <TextInput
            style={s.searchInput}
            placeholder="Search rides, food, rooms…"
            placeholderTextColor={G.light}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Feather name="x-circle" size={16} color={G.light} />
            </TouchableOpacity>
          )}
        </View>

        {/* ── LOCATION PICKER ─────────────────── */}
        <View style={{ marginHorizontal: 22, marginBottom: 24, zIndex: 10 }}>
          <TouchableOpacity 
            style={[s.searchWrap, { marginHorizontal: 0, marginTop: 0, marginBottom: 0, height: 48, backgroundColor: 'rgba(255,255,255,0.7)' }]} 
            onPress={() => setShowLocPicker(!showLocPicker)}
            activeOpacity={0.8}
          >
            <Feather name="map-pin" size={15} color={G.primary} style={{ marginRight: 10 }} />
            <Text style={{ flex: 1, color: selectedLoc === 'Select University' ? G.light : G.dark, fontSize: 14, fontWeight: '600' }}>
              {selectedLoc}
            </Text>
            <Feather name={showLocPicker ? "chevron-up" : "chevron-down"} size={16} color={G.light} />
          </TouchableOpacity>
          {showLocPicker && (
            <View style={{ 
              position: 'absolute', top: 55, left: 0, right: 0, 
              backgroundColor: G.white, borderRadius: 16, padding: 5,
              shadowColor: G.black, shadowOffset: { width: 0, height: 5 }, 
              shadowOpacity: 0.15, shadowRadius: 15, elevation: 10,
              maxHeight: 200, zIndex: 100, borderWidth: 1, borderColor: G.borderLight
            }}>
              <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={true}>
                <TouchableOpacity 
                  style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: G.bgLight }}
                  onPress={() => { setSelectedLoc('Select University'); setShowLocPicker(false); }}
                >
                  <Text style={{ color: selectedLoc === 'Select University' ? G.primary : G.dark, fontWeight: '600', fontSize: 14 }}>
                    None (Show All Services)
                  </Text>
                </TouchableOpacity>
                {locations.map(loc => (
                  <TouchableOpacity 
                    key={loc} 
                    style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: G.bgLight }}
                    onPress={() => { setSelectedLoc(loc); setShowLocPicker(false); }}
                  >
                    <Text style={{ 
                      color: selectedLoc === loc ? G.primary : G.dark, 
                      fontWeight: selectedLoc === loc ? '600' : '500',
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

        {selectedLoc === 'Select University' ? (
          <>
            {/* ── SERVICES ──────────────────────── */}
            <Text style={s.sectionLabel}>How can we help you?</Text>
            <View style={s.serviceRow}>
              {SERVICES.map((svc) => (
                <PressCard key={svc.id} style={s.svcItem} onPress={() => go(svc.screen, { location: selectedLoc })}>
                  <BlurView intensity={70} tint="light" style={s.svcCard}>
                    <View style={s.svcIconWrap}>
                      <Feather name={svc.feather} size={26} color={G.black} />
                    </View>
                    <Text style={s.svcLabel}>{svc.label}</Text>
                    <Text style={s.svcDesc}>{svc.desc}</Text>
                  </BlurView>
                </PressCard>
              ))}
            </View>
          </>
        ) : (
          <View style={{ zIndex: 1 }}>
            {/* ── FOOD & RESTAURANTS ────────────── */}
            <View style={s.section}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <Text style={s.sectionTitle}>Food near {selectedLoc}</Text>
                <TouchableOpacity onPress={() => go('Food', { location: selectedLoc })}>
                  <Text style={{ fontSize: 13, color: G.primary, fontWeight: '700' }}>See All</Text>
                </TouchableOpacity>
              </View>
              {filteredRestaurants.length === 0 ? (
                <Text style={{ color: G.light, fontSize: 14 }}>No restaurants found here.</Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {filteredRestaurants.slice(0, 5).map(r => (
                    <PressCard key={r.id} style={{ width: 220, marginRight: 15 }} onPress={() => go('Food', { location: selectedLoc })}>
                      <BlurView intensity={70} tint="light" style={s.dashCard}>
                        <View style={s.dashImgPlace}>
                          <Feather name="coffee" size={30} color={G.light} />
                        </View>
                        <Text style={s.dashTitle} numberOfLines={1}>{r.name}</Text>
                        <Text style={s.dashSub}>{r.category}</Text>
                      </BlurView>
                    </PressCard>
                  ))}
                </ScrollView>
              )}
            </View>

            {/* ── ROOMS & BOARDING ──────────────── */}
            <View style={s.section}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <Text style={s.sectionTitle}>Rooms near {selectedLoc}</Text>
                <TouchableOpacity onPress={() => go('Rooms', { location: selectedLoc })}>
                  <Text style={{ fontSize: 13, color: G.primary, fontWeight: '700' }}>See All</Text>
                </TouchableOpacity>
              </View>
              {filteredRooms.length === 0 ? (
                <Text style={{ color: G.light, fontSize: 14 }}>No rooms found here.</Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {filteredRooms.slice(0, 5).map(r => (
                    <PressCard key={r.id} style={{ width: 220, marginRight: 15 }} onPress={() => go('Rooms', { location: selectedLoc })}>
                      <BlurView intensity={70} tint="light" style={s.dashCard}>
                        <View style={s.dashImgPlace}>
                          <Feather name="grid" size={30} color={G.light} />
                        </View>
                        <Text style={s.dashTitle} numberOfLines={1}>{r.title}</Text>
                        <Text style={s.dashSub}>{r.price}</Text>
                      </BlurView>
                    </PressCard>
                  ))}
                </ScrollView>
              )}
            </View>

            {/* ── NEARBY RIDES ──────────────────── */}
            <View style={s.section}>
              <Text style={s.sectionTitle}>Available Vehicles</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
                {vehicles.map(v => (
                  <View key={v.vehicle_type} style={{ alignItems: 'center', marginRight: 20 }}>
                    <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: G.white, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: G.borderLight, marginBottom: 5 }}>
                      <Feather name={v.icon || 'navigation'} size={20} color={G.dark} />
                    </View>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: G.dark }}>{v.name}</Text>
                  </View>
                ))}
              </ScrollView>
              <PressCard onPress={() => go('Rides', { location: selectedLoc })}>
                <BlurView intensity={90} tint="dark" style={{ borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <Feather name="navigation" size={18} color={G.white} style={{ marginRight: 10 }} />
                  <Text style={{ color: G.white, fontSize: 15, fontWeight: '700' }}>Book a Ride from {selectedLoc}</Text>
                </BlurView>
              </PressCard>
            </View>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  </GlassBg>
  );
}

const card = {
  backgroundColor: 'rgba(255,255,255,0.5)', // Liquid glass transparency
  borderRadius:    26,
  borderWidth:     1.5,
  borderColor:     'rgba(255,255,255,0.7)',
  overflow:        'hidden',
  ...G.shadowMd,
};

const s = StyleSheet.create({
  safe:   { flex: 1 },
  scroll: { paddingBottom: 120 },

  topBar: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    paddingHorizontal: 22,
    paddingTop:     20,
    paddingBottom:  10,
  },
  greetSm: { fontSize: 13, color: G.mid, fontWeight: '500', marginBottom: 2 },
  greetLg: { fontSize: 22, fontWeight: '800', color: G.black, letterSpacing: -0.5 },
  bellBtn: {
    width:           44, height: 44, borderRadius: 22,
    backgroundColor: G.white, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: G.border,
    ...G.shadowSm,
  },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.45)', marginHorizontal: 22, marginTop: 14, marginBottom: 24,
    borderRadius: 24, paddingHorizontal: 18, paddingVertical: 14,
    borderWidth: 1, borderColor: G.borderLight,
    ...G.shadowSm,
  },
  searchInput: { flex: 1, fontSize: 14, color: G.dark, fontWeight: '500' },

  sectionLabel: { fontSize: 13, fontWeight: '700', color: G.mid, paddingHorizontal: 22, marginBottom: 12, letterSpacing: 0.5, textTransform: 'uppercase' },

  serviceRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 30 },
  svcItem:    { flex: 1 },
  svcCard: {
    ...card, borderRadius: 20, padding: 16, alignItems: 'center',
  },
  svcIconWrap: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: G.bg, justifyContent: 'center', alignItems: 'center',
    marginBottom: 10, borderWidth: 1, borderColor: G.border,
  },
  svcLabel: { fontSize: 13, fontWeight: '800', color: G.dark, marginBottom: 3 },
  svcDesc:  { fontSize: 10, color: G.light, fontWeight: '500', textAlign: 'center' },

  section:      { paddingHorizontal: 22, marginBottom: 28 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: G.black, marginBottom: 14, letterSpacing: -0.3 },

  locRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  locCardWrap: { flex: 1 },
  locCard: {
    ...card, borderRadius: 14, padding: 14, alignItems: 'center',
  },
  locIconWrap: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: G.bg, justifyContent: 'center', alignItems: 'center',
    marginBottom: 8, borderWidth: 1, borderColor: G.border,
  },
  locTitle: { fontSize: 13, fontWeight: '700', color: G.dark },
  locSub:   { fontSize: 10, color: G.light, marginTop: 2 },

  destBar: {
    ...card, borderRadius: 26, flexDirection: 'row', alignItems: 'center', padding: 18,
    backgroundColor: 'rgba(0,0,0,0.65)', borderColor: G.borderLight, borderWidth: 1,
  },
  destText: { flex: 1, fontSize: 14, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  destBtn:  {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center',
  },

  quickList: { gap: 10 },
  quickCard: {
    ...card, borderRadius: 16, flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14,
  },
  quickIcon: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.4)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: G.border,
  },
  quickTitle: { fontSize: 15, fontWeight: '700', color: G.dark, marginBottom: 2 },
  quickDesc:  { fontSize: 12, color: G.light },

  promoScroll: { gap: 14, paddingRight: 4 },
  promoCard: {
    ...card, borderRadius: 20, padding: 20, width: 280, marginRight: 16,
  },
  promoIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
  },
  promoTitle: { fontSize: 18, fontWeight: '800', color: G.white, marginBottom: 12, letterSpacing: -0.3 },
  promoCodeWrap: {
    backgroundColor: G.white, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
    alignSelf: 'flex-start',
  },
  promoCode: { fontSize: 12, fontWeight: '800', color: G.dark, letterSpacing: 1 },

  dashCard: {
    ...card, borderRadius: 16, padding: 14,
  },
  dashImgPlace: {
    width: '100%', height: 100, backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 12, marginBottom: 12, justifyContent: 'center', alignItems: 'center',
  },
  dashTitle: { fontSize: 15, fontWeight: '700', color: G.dark, marginBottom: 4 },
  dashSub: { fontSize: 12, color: G.light, fontWeight: '500' },
});
