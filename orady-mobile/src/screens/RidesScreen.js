import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  TextInput, SafeAreaView, StatusBar, Alert, Animated, FlatList,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import GlassBg from '../components/GlassBg';
import { ridesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { G } from '../theme';

const STATUS_COLORS = {
  completed: '#10B981', cancelled: '#EF4444',
  pending: '#F59E0B',   accepted: '#3B82F6', picked_up: '#8B5CF6',
};

// Haversine distance (km) — mirrors web app's calculateDistance
function haversine(p1, p2) {
  const R = 6371;
  const dLat = (p2.lat - p1.lat) * Math.PI / 180;
  const dLon = (p2.lng - p1.lng) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(p1.lat * Math.PI / 180) * Math.cos(p2.lat * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/* Animated press scale helper */
function PressCard({ children, style, onPress, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <TouchableOpacity
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 20 }).start()}
      onPress={onPress} activeOpacity={1} disabled={disabled}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

export default function RidesScreen({ navigation, route }) {
  const { user } = useAuth();
  const [popularPlaces, setPopularPlaces] = useState([]);

  // Location (stores { label, sub, lat, lng } once geocoded)
  const [pickupLoc,   setPickupLoc]   = useState(null);
  const [dropoffLoc,  setDropoffLoc]  = useState(null);
  
  const defaultLoc = route?.params?.location && route.params.location !== 'Select University' ? route.params.location : '';
  const [pickupQ,     setPickupQ]     = useState(defaultLoc);
  const [dropoffQ,    setDropoffQ]    = useState('');
  const [focusField,  setFocusField]  = useState(null); // 'pickup' | 'dropoff' | null
  const [suggestions, setSuggestions] = useState([]);
  const [geoLoading,  setGeoLoading]  = useState(false);

  // Vehicles & fare
  const [vehicles,        setVehicles]        = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [distance,        setDistance]        = useState(0);

  // Booking
  const [loading,   setLoading]   = useState(false);
  const [searching, setSearching] = useState(false);
  const [timer,     setTimer]     = useState(60);
  const timerRef = useRef(null);

  // Trip history
  const [showHistory, setShowHistory] = useState(false);
  const [history,     setHistory]     = useState([]);
  const [histLoading, setHistLoading] = useState(false);

  // ── Load vehicle types and universities from backend ─────────────────────
  useEffect(() => {
    ridesAPI.getVehicleTypes()
      .then(res => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map(v => ({
            id:    v.vehicle_type,
            name:  v.name,
            icon:  v.icon || 'navigation',
            base:  parseFloat(v.base_rate   || 0),
            perKm: parseFloat(v.per_km_rate || 0),
            desc:  v.eta_default ? `~${v.eta_default} ETA` : '',
          }));
          setVehicles(mapped);
          setSelectedVehicle(mapped[0]?.id || null);
        }
      })
      .catch(() => {});

    // Fetch all locations (including Universities) to populate popular places dynamically
    import('../services/api').then(({ configAPI }) => {
      configAPI.getLocations()
        .then(res => {
          if (Array.isArray(res.data) && res.data.length > 0) {
            const mappedPlaces = res.data.map(u => ({
              label: u.name,
              sub: u.type,
              lat: parseFloat(u.latitude),
              lng: parseFloat(u.longitude)
            }));
            setPopularPlaces(mappedPlaces);
          }
        })
        .catch(() => {});
    });
  }, []);

  // ── Compute Haversine distance when both points known ────────────────────
  useEffect(() => {
    if (pickupLoc && dropoffLoc) setDistance(haversine(pickupLoc, dropoffLoc));
    else setDistance(0);
  }, [pickupLoc, dropoffLoc]);

  // ── Nominatim geocoding (debounced 400ms, like web) ──────────────────────
  const abortRef = useRef(null);
  const doGeocode = useCallback(async (query) => {
    if (!query || query.trim().length < 2) { setSuggestions([]); return; }
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    setGeoLoading(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1&countrycodes=lk`;
      const res  = await fetch(url, { signal: abortRef.current.signal });
      const data = await res.json();
      setSuggestions(data.map(item => ({
        label: item.display_name.split(',')[0],
        sub:   item.display_name.split(',').slice(1, 3).join(', ').trim(),
        lat:   parseFloat(item.lat),
        lng:   parseFloat(item.lon),
      })));
    } catch (e) {
      if (e.name !== 'AbortError') setSuggestions([]);
    } finally {
      setGeoLoading(false);
    }
  }, []);

  useEffect(() => {
    const q = focusField === 'pickup' ? pickupQ : focusField === 'dropoff' ? dropoffQ : null;
    if (!q) { setSuggestions([]); return; }
    const h = setTimeout(() => doGeocode(q), 400);
    return () => clearTimeout(h);
  }, [pickupQ, dropoffQ, focusField, doGeocode]);

  const selectSuggestion = (item) => {
    if (focusField === 'pickup') { setPickupLoc(item);  setPickupQ(item.label);  }
    else                         { setDropoffLoc(item); setDropoffQ(item.label); }
    setSuggestions([]); setFocusField(null);
  };

  // ── Fare calculation (base + perKm × distance) — matches web ─────────────
  const vData = vehicles.find(v => v.id === selectedVehicle) || vehicles[0];
  const computedFare = vData ? Math.round(vData.base + vData.perKm * (distance || 5)) : 0;

  // ── 60s countdown timer — mirrors web's startSearchingTimer ─────────────
  const startTimer = () => {
    setTimer(60);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          setSearching(false);
          setLoading(false);
          Alert.alert('No Drivers Found', 'No vehicles found nearby. Please try again.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };
  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  // ── Trip History ──────────────────────────────────────────────────────────
  const fetchHistory = async () => {
    if (!user?.id) return;
    setHistLoading(true);
    try {
      const res  = await ridesAPI.getHistory(user.id);
      setHistory(res.data?.trips || []);
    } catch { setHistory([]); }
    finally  { setHistLoading(false); }
  };

  // ── Book ride ─────────────────────────────────────────────────────────────
  const handleBook = async () => {
    if (!pickupQ.trim() || !dropoffQ.trim()) {
      Alert.alert('Missing Details', 'Please enter both pickup and destination.'); return;
    }
    if (!user) {
      Alert.alert('Login Required', 'Please log in to book a ride.', [
        { text: 'Login',  onPress: () => navigation.navigate('RoleSelection', { nextScreen: 'Login' }) },
        { text: 'Cancel', style: 'cancel' },
      ]); return;
    }
    setLoading(true); setSearching(true); startTimer();
    try {
      const res = await ridesAPI.createRequest({
        passenger_id:     user.id,
        pickup_location:  pickupQ.trim(),
        pickup_lat:       pickupLoc?.lat  || 6.9271,
        pickup_lng:       pickupLoc?.lng  || 79.8612,
        dropoff_location: dropoffQ.trim(),
        dropoff_lat:      dropoffLoc?.lat || 6.9000,
        dropoff_lng:      dropoffLoc?.lng || 79.8500,
        vehicle_type:     vData.id,
        estimated_fare:   computedFare,
        distance_km:      distance || 5,
      });
      if (res.data?.success) {
        clearInterval(timerRef.current);
        setSearching(false); setPickupQ(''); setDropoffQ('');
        setPickupLoc(null);  setDropoffLoc(null);
        navigation.navigate('RideActive', { rideId: res.data.id });
      } else {
        throw new Error(res.data?.error || 'Failed');
      }
    } catch (e) {
      clearInterval(timerRef.current); setSearching(false);
      Alert.alert('Booking Failed', e.response?.data?.error || e.message || 'Unable to book ride.');
    } finally { setLoading(false); }
  };

  // ═══════════════════════════════════════════════════════
  //  TRIP HISTORY PANEL
  // ═══════════════════════════════════════════════════════
  if (showHistory) {
    return (
      <GlassBg>
        <SafeAreaView style={s.safe}>
          <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
          <View style={s.header}>
            <TouchableOpacity style={s.backBtn} onPress={() => setShowHistory(false)}>
              <Feather name="arrow-left" size={20} color={G.dark} />
            </TouchableOpacity>
            <View>
              <Text style={s.headerSm}>YOUR</Text>
              <Text style={s.headerLg}>Trip History</Text>
            </View>
          </View>
          {histLoading ? (
            <View style={s.centerState}>
              <Feather name="loader" size={28} color={G.light} />
              <Text style={s.stateText}>Loading history…</Text>
            </View>
          ) : history.length === 0 ? (
            <View style={s.centerState}>
              <Feather name="clock" size={44} color={G.light} />
              <Text style={s.stateText}>No trips yet</Text>
            </View>
          ) : (
            <FlatList
              data={history}
              keyExtractor={i => String(i.id)}
              contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const clr = STATUS_COLORS[item.status] || '#9CA3AF';
                return (
                  <BlurView intensity={60} tint="light" style={s.histCard}>
                    <View style={s.histTop}>
                      <View style={[s.histBadge, { backgroundColor: clr + '22' }]}>
                        <Text style={[s.histBadgeText, { color: clr }]}>{item.status?.toUpperCase()}</Text>
                      </View>
                      <Text style={s.histFare}>Rs. {Number(item.estimated_fare || 0).toLocaleString()}</Text>
                    </View>
                    <View style={s.histRoute}><View style={[s.rDot, { backgroundColor: G.black }]} /><Text style={s.histLoc} numberOfLines={1}>{item.pickup_location}</Text></View>
                    <View style={s.rLine} />
                    <View style={s.histRoute}><View style={[s.rDot, { borderWidth: 2, borderColor: G.dark, backgroundColor: 'transparent' }]} /><Text style={s.histLoc} numberOfLines={1}>{item.dropoff_location}</Text></View>
                    <View style={s.histMeta}>
                      <Text style={s.histMetaTxt}>{item.vehicle_type}</Text>
                      {!!item.driver_name && <Text style={s.histMetaTxt}>· {item.driver_name}</Text>}
                      <Text style={s.histMetaTxt}>· {item.distance_km || '—'} km</Text>
                    </View>
                  </BlurView>
                );
              }}
            />
          )}
        </SafeAreaView>
      </GlassBg>
    );
  }

  // ═══════════════════════════════════════════════════════
  //  MAIN BOOKING SCREEN
  // ═══════════════════════════════════════════════════════
  const showSug = focusField && (suggestions.length > 0 || geoLoading);

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.headerSm}>Book</Text>
            <Text style={s.headerLg}>Rides & Mobility</Text>
          </View>
          <TouchableOpacity style={s.iconBtn} onPress={() => { setShowHistory(true); fetchHistory(); }}>
            <Feather name="clock" size={18} color={G.dark} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={s.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* Searching banner with 60s countdown */}
          {searching && (
            <BlurView intensity={80} tint="dark" style={s.searchBanner}>
              <View style={s.searchLeft}>
                <View style={s.searchDot} />
                <Text style={s.searchTxt}>Finding your driver…</Text>
              </View>
              <View style={s.timerBox}>
                <Text style={s.timerNum}>{timer}</Text>
                <Text style={s.timerUnit}>s</Text>
              </View>
            </BlurView>
          )}

          {/* Location card */}
          <BlurView intensity={70} tint="light" style={s.locCard}>
            <Text style={s.cardTitle}>Where to?</Text>

            {/* Pickup row */}
            <View style={s.inputRow}>
              <View style={[s.dot, { backgroundColor: G.black }]} />
              <TextInput
                style={s.textInput} placeholder="Pickup location" placeholderTextColor={G.light}
                value={pickupQ}
                onChangeText={t => { setPickupQ(t); setPickupLoc(null); }}
                onFocus={() => setFocusField('pickup')}
              />
              {!!pickupQ && (
                <TouchableOpacity onPress={() => { setPickupQ(''); setPickupLoc(null); setSuggestions([]); }}>
                  <Feather name="x" size={14} color={G.light} />
                </TouchableOpacity>
              )}
            </View>

            <View style={s.routeLine} />

            {/* Dropoff row */}
            <View style={s.inputRow}>
              <View style={[s.dot, { borderWidth: 2, borderColor: G.dark, backgroundColor: 'transparent' }]} />
              <TextInput
                style={s.textInput} placeholder="Destination" placeholderTextColor={G.light}
                value={dropoffQ}
                onChangeText={t => { setDropoffQ(t); setDropoffLoc(null); }}
                onFocus={() => setFocusField('dropoff')}
              />
              {!!dropoffQ && (
                <TouchableOpacity onPress={() => { setDropoffQ(''); setDropoffLoc(null); setSuggestions([]); }}>
                  <Feather name="x" size={14} color={G.light} />
                </TouchableOpacity>
              )}
            </View>

            {/* Geocoding suggestions */}
            {showSug && (
              <View style={s.suggestBox}>
                {geoLoading ? (
                  <View style={s.sugRow}>
                    <Feather name="loader" size={14} color={G.light} /><Text style={s.sugSub}> Searching…</Text>
                  </View>
                ) : suggestions.map((item, i) => (
                  <TouchableOpacity
                    key={i} style={[s.sugRow, i < suggestions.length - 1 && s.sugBorder]}
                    onPress={() => selectSuggestion(item)}
                  >
                    <Feather name="map-pin" size={14} color={G.mid} style={{ marginRight: 10 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.sugLabel} numberOfLines={1}>{item.label}</Text>
                      {!!item.sub && <Text style={s.sugSub} numberOfLines={1}>{item.sub}</Text>}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Distance badge */}
            {distance > 0 && (
              <View style={s.distBadge}>
                <Feather name="navigation" size={11} color={G.white} style={{ marginRight: 5 }} />
                <Text style={s.distTxt}>{distance} km · Est. Rs. {computedFare.toLocaleString()}</Text>
              </View>
            )}
          </BlurView>

          {/* Popular destinations */}
          <Text style={s.sectionTitle}>Popular Destinations</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.popScroll}>
            {popularPlaces.map(place => (
              <TouchableOpacity
                key={place.label} style={s.popPill}
                onPress={() => { setDropoffLoc(place); setDropoffQ(place.label); }}
                activeOpacity={0.8}
              >
                <Feather name="map-pin" size={11} color={G.mid} style={{ marginRight: 5 }} />
                <Text style={s.popText}>{place.label.split(' ').slice(0, 3).join(' ')}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Vehicle selection — fare updates with distance */}
          <Text style={s.sectionTitle}>Select Vehicle</Text>
          <View style={s.vehicleGrid}>
            {vehicles.map(v => {
              const sel  = selectedVehicle === v.id;
              const fare = Math.round(v.base + v.perKm * (distance || 5));
              return (
                <TouchableOpacity
                  key={v.id} style={[s.vehicleCard, sel && s.vehicleCardSel]}
                  onPress={() => setSelectedVehicle(v.id)} activeOpacity={0.85}
                >
                  {sel && <View style={s.selCheck}><Feather name="check" size={11} color={G.white} /></View>}
                  <View style={[s.vehicleIcon, sel && s.vehicleIconSel]}>
                    <Feather name={v.icon} size={22} color={sel ? G.white : G.dark} />
                  </View>
                  <Text style={[s.vehicleName, sel && s.vehicleNameSel]}>{v.name}</Text>
                  <Text style={[s.vehicleDesc, sel && { color: 'rgba(255,255,255,0.65)' }]}>{v.desc}</Text>
                  <Text style={[s.vehiclePrice, sel && { color: G.white }]}>
                    Rs. {fare.toLocaleString()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Fare summary */}
          {vData && (
            <BlurView intensity={70} tint="light" style={s.fareSummary}>
              <Text style={s.fareTitle}>Estimated Fare</Text>
              <View style={s.fareRow}>
                <Text style={s.fareLabel}>{vData.name}{distance > 0 ? ` · ${distance} km` : ''}</Text>
                <Text style={s.fareValue}>Rs. {computedFare.toLocaleString()}</Text>
              </View>
              <Text style={s.fareNote}>
                Base Rs.{vData.base} + Rs.{vData.perKm}/km × {distance > 0 ? distance : '~5'} km
              </Text>
            </BlurView>
          )}

          {/* Book button */}
          <AnimBtn
            style={[s.bookBtn, (loading || searching) && { opacity: 0.55 }]}
            onPress={handleBook} disabled={loading || searching}
          >
            <Text style={s.bookBtnText}>
              {searching ? `Searching… (${timer}s)` : loading ? 'Booking…' : `Request ${vData?.name}`}
            </Text>
            {!loading && !searching && <Feather name="arrow-right" size={18} color={G.white} style={{ marginLeft: 8 }} />}
          </AnimBtn>

          <BlurView intensity={70} tint="light" style={s.safetyNote}>
            <Feather name="shield" size={16} color={G.mid} style={{ marginRight: 10 }} />
            <Text style={s.safetyText}>All rides are tracked and insured. Share your trip for extra safety.</Text>
          </BlurView>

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
    paddingHorizontal: 22, paddingTop: 20, paddingBottom: 14,
  },
  headerSm: { fontSize: 12, color: G.light, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 2 },
  headerLg: { fontSize: 24, fontWeight: '800', color: G.black, letterSpacing: -0.5 },
  backBtn:  { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.5)', justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)' },
  iconBtn:  { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.45)', justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', ...G.shadowSm },

  searchBanner: { borderRadius: 20, paddingVertical: 14, paddingHorizontal: 20, marginBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  searchLeft:   { flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchDot:    { width: 10, height: 10, borderRadius: 5, backgroundColor: '#10B981' },
  searchTxt:    { color: G.white, fontSize: 14, fontWeight: '700' },
  timerBox:     { flexDirection: 'row', alignItems: 'baseline' },
  timerNum:     { fontSize: 28, fontWeight: '900', color: G.white },
  timerUnit:    { fontSize: 13, color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginLeft: 2 },

  locCard:   { backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, padding: 22, marginBottom: 22, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden', ...G.shadowLg },
  cardTitle: { fontSize: 16, fontWeight: '800', color: G.black, marginBottom: 16 },
  inputRow:  { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  dot:       { width: 11, height: 11, borderRadius: 6, marginRight: 14 },
  routeLine: { height: 1, backgroundColor: G.border, marginLeft: 20, marginVertical: 4 },
  textInput: { flex: 1, fontSize: 15, color: G.dark, fontWeight: '500', paddingVertical: 4 },

  suggestBox: { marginTop: 8, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', overflow: 'hidden' },
  sugRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14 },
  sugBorder:  { borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.04)' },
  sugLabel:   { fontSize: 14, fontWeight: '600', color: G.dark },
  sugSub:     { fontSize: 12, color: G.light, fontWeight: '400', marginTop: 1 },

  distBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: G.black, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, marginTop: 12 },
  distTxt:   { color: G.white, fontSize: 11, fontWeight: '700' },

  sectionTitle: { fontSize: 16, fontWeight: '800', color: G.black, marginBottom: 12, letterSpacing: -0.2 },
  popScroll:    { gap: 8, flexDirection: 'row', marginBottom: 22 },
  popPill:      { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.5)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 100, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)' },
  popText:      { fontSize: 13, fontWeight: '600', color: G.dark },

  vehicleGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 22 },
  vehicleCard:    { width: '47%', backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, padding: 18, alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', position: 'relative', ...G.shadowSm },
  vehicleCardSel: { backgroundColor: 'rgba(24,25,28,0.85)', borderColor: 'rgba(255,255,255,0.2)', ...G.shadowMd },
  selCheck:       { position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  vehicleIcon:    { width: 46, height: 46, borderRadius: 14, backgroundColor: G.bg, justifyContent: 'center', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: G.border },
  vehicleIconSel: { backgroundColor: 'rgba(255,255,255,0.15)', borderColor: 'transparent' },
  vehicleName:    { fontSize: 14, fontWeight: '800', color: G.dark, marginBottom: 2 },
  vehicleNameSel: { color: G.white },
  vehicleDesc:    { fontSize: 11, color: G.light, marginBottom: 6, fontWeight: '500' },
  vehiclePrice:   { fontSize: 15, fontWeight: '800', color: G.dark },

  fareSummary: { backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 24, padding: 20, marginBottom: 18, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', ...G.shadowSm },
  fareTitle:   { fontSize: 11, fontWeight: '700', color: G.light, marginBottom: 10, letterSpacing: 0.8, textTransform: 'uppercase' },
  fareRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  fareLabel:   { fontSize: 15, fontWeight: '600', color: G.dark },
  fareValue:   { fontSize: 20, fontWeight: '900', color: G.black },
  fareNote:    { fontSize: 11, color: G.light },

  bookBtn:     { backgroundColor: 'rgba(24,25,28,0.85)', borderRadius: 24, paddingVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)', ...G.shadowLg },
  bookBtnText: { color: G.white, fontSize: 17, fontWeight: '800', letterSpacing: 0.2 },
  safetyNote:  { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 24, padding: 16, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)' },
  safetyText:  { flex: 1, fontSize: 12, color: G.mid, lineHeight: 18, fontWeight: '500' },

  centerState:  { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 80 },
  stateText:    { fontSize: 15, color: G.light, fontWeight: '500' },

  histCard:     { backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 24, padding: 18, marginBottom: 12, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden', ...G.shadowSm },
  histTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  histBadge:    { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  histBadgeText:{ fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  histFare:     { fontSize: 16, fontWeight: '900', color: G.black },
  histRoute:    { flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  rDot:         { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  rLine:        { height: 1, backgroundColor: G.border, marginLeft: 16, marginVertical: 2 },
  histLoc:      { flex: 1, fontSize: 13, fontWeight: '600', color: G.dark },
  histMeta:     { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: G.border },
  histMetaTxt:  { fontSize: 11, color: G.light, fontWeight: '500' },
});
