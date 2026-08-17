import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  SafeAreaView, StatusBar, Alert, Animated,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import GlassBg from '../components/GlassBg';
import { ridesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { G } from '../theme';

// Status pipeline
const STATUS_STEPS = [
  { key: 'pending',   label: 'Finding Driver',   icon: 'search' },
  { key: 'accepted',  label: 'Driver Found',      icon: 'user-check' },
  { key: 'arrived',   label: 'Driver Arrived',    icon: 'map-pin' },
  { key: 'picked_up', label: 'Trip In Progress',  icon: 'navigation' },
  { key: 'completed', label: 'Completed',          icon: 'check-circle' },
];

function PulseCircle() {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.2, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,   duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={[s.pulseRing, { transform: [{ scale: pulse }] }]} />
  );
}

export default function RideActiveScreen({ route, navigation }) {
  const { rideId } = route.params;
  const { user }   = useAuth();

  const [ride,      setRide]      = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [cancelling,setCancelling]= useState(false);

  const pollRef = useRef(null);

  const fetchRide = useCallback(async () => {
    try {
      const res  = await ridesAPI.getActiveRide(user.id);
      const data = res.data;
      if (data) {
        setRide(data);
        if (data.status === 'completed' || data.status === 'cancelled') {
          clearInterval(pollRef.current);
          if (data.status === 'completed') {
            setTimeout(() => {
              Alert.alert(
                '🎉 Ride Completed!',
                `Thanks for riding with ORADY!\nFare: Rs. ${Number(data.estimated_fare || 0).toLocaleString()}`,
                [{ text: 'OK', onPress: () => navigation.replace('MainTabs') }]
              );
            }, 500);
          }
        }
      } else {
        // No active ride found; maybe cancelled by server
        clearInterval(pollRef.current);
        setRide(null);
      }
    } catch (e) {
      console.log('Poll error:', e.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchRide();
    pollRef.current = setInterval(fetchRide, 5000); // poll every 5 s
    return () => clearInterval(pollRef.current);
  }, [fetchRide]);

  const handleCancel = () => {
    Alert.alert('Cancel Ride', 'Are you sure you want to cancel this ride?', [
      { text: 'Keep Ride', style: 'cancel' },
      {
        text: 'Cancel Ride', style: 'destructive',
        onPress: async () => {
          setCancelling(true);
          try {
            await ridesAPI.cancelRide(ride?.id || rideId);
            clearInterval(pollRef.current);
            navigation.replace('Rides');
          } catch {
            Alert.alert('Error', 'Could not cancel ride. Please try again.');
          } finally {
            setCancelling(false);
          }
        },
      },
    ]);
  };

  // Derive current step index
  const statusKey   = ride?.status || 'pending';
  const stepIndex   = STATUS_STEPS.findIndex(s => s.key === statusKey);
  const currentStep = STATUS_STEPS[stepIndex] || STATUS_STEPS[0];
  const isPending   = statusKey === 'pending';

  if (loading && !ride) {
    return (
      <GlassBg>
        <SafeAreaView style={s.safe}>
          <View style={s.centerState}>
            <Feather name="loader" size={34} color={G.light} />
            <Text style={s.stateText}>Loading ride status…</Text>
          </View>
        </SafeAreaView>
      </GlassBg>
    );
  }

  if (!ride) {
    return (
      <GlassBg>
        <SafeAreaView style={s.safe}>
          <View style={s.centerState}>
            <Feather name="x-circle" size={44} color={G.light} />
            <Text style={s.stateText}>No active ride found.</Text>
            <TouchableOpacity style={s.goBackBtn} onPress={() => navigation.replace('Rides')}>
              <Text style={s.goBackText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </GlassBg>
    );
  }

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.headerSm}>ACTIVE RIDE</Text>
            <Text style={s.headerLg}>{currentStep.label}</Text>
          </View>
          <View style={[s.iconBtn, { position: 'relative' }]}>
            {isPending && <PulseCircle />}
            <Feather name={currentStep.icon} size={20} color={G.dark} style={{ zIndex: 2 }} />
          </View>
        </View>

        {/* Status stepper */}
        <BlurView intensity={70} tint="light" style={s.stepperCard}>
          {STATUS_STEPS.map((step, i) => {
            const done   = i <= stepIndex;
            const active = i === stepIndex;
            return (
              <View key={step.key} style={s.stepRow}>
                <View style={s.stepLeft}>
                  <View style={[s.stepDot, done && s.stepDotDone, active && s.stepDotActive]}>
                    {done && <Feather name={active ? 'circle' : 'check'} size={11} color={G.white} />}
                  </View>
                  {i < STATUS_STEPS.length - 1 && (
                    <View style={[s.stepLine, done && i < stepIndex && s.stepLineDone]} />
                  )}
                </View>
                <View style={s.stepContent}>
                  <Text style={[s.stepLabel, active && s.stepLabelActive]}>{step.label}</Text>
                </View>
              </View>
            );
          })}
        </BlurView>

        {/* Route summary */}
        <BlurView intensity={70} tint="light" style={s.routeCard}>
          <View style={s.routeRow}>
            <View style={[s.dot, { backgroundColor: G.black }]} />
            <Text style={s.routeText} numberOfLines={1}>{ride.pickup_location}</Text>
          </View>
          <View style={s.routeLine} />
          <View style={s.routeRow}>
            <View style={[s.dot, { borderWidth: 2, borderColor: G.dark, backgroundColor: 'transparent' }]} />
            <Text style={s.routeText} numberOfLines={1}>{ride.dropoff_location}</Text>
          </View>
          <View style={s.fareRow}>
            <View>
              <Text style={s.fareLabel}>Vehicle</Text>
              <Text style={s.fareValue}>{ride.vehicle_type}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={s.fareLabel}>Est. Fare</Text>
              <Text style={s.fareValue}>Rs. {Number(ride.estimated_fare || 0).toLocaleString()}</Text>
            </View>
          </View>
        </BlurView>

        {/* Driver card — shown once accepted */}
        {ride.driver_name && (
          <BlurView intensity={70} tint="light" style={s.driverCard}>
            <View style={s.driverAvatar}>
              <Feather name="user" size={24} color={G.dark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.driverName}>{ride.driver_name}</Text>
              <Text style={s.driverSub}>
                {ride.vehicle_type} · {ride.vehicle_model || ''} {ride.vehicle_plate ? `· ${ride.vehicle_plate}` : ''}
              </Text>
            </View>
            {!!ride.driver_phone && (
              <View style={s.callBtn}>
                <Feather name="phone" size={16} color={G.dark} />
              </View>
            )}
          </BlurView>
        )}

        {/* Cancel button — only when pending */}
        {isPending && (
          <TouchableOpacity
            style={[s.cancelBtn, cancelling && { opacity: 0.5 }]}
            onPress={handleCancel}
            disabled={cancelling}
          >
            <Feather name="x" size={16} color={G.error || '#E53935'} style={{ marginRight: 8 }} />
            <Text style={s.cancelText}>{cancelling ? 'Cancelling…' : 'Cancel Ride'}</Text>
          </TouchableOpacity>
        )}

        <Text style={s.liveNote}>Status updates automatically every 5 seconds</Text>
      </SafeAreaView>
    </GlassBg>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 22, paddingTop: 20, paddingBottom: 14,
  },
  headerSm: { fontSize: 11, color: G.light, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 2 },
  headerLg: { fontSize: 22, fontWeight: '800', color: G.black, letterSpacing: -0.3 },
  iconBtn:  {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.5)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
  },
  pulseRing: {
    position: 'absolute', width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(24,25,28,0.12)', zIndex: 0,
  },

  stepperCard: {
    marginHorizontal: 22, marginBottom: 14,
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, padding: 20,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden',
    ...G.shadowSm,
  },
  stepRow:     { flexDirection: 'row', alignItems: 'flex-start', minHeight: 48 },
  stepLeft:    { width: 28, alignItems: 'center' },
  stepDot:     {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.08)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(0,0,0,0.1)',
  },
  stepDotDone:   { backgroundColor: G.black, borderColor: G.black },
  stepDotActive: { backgroundColor: G.dark, borderColor: G.dark },
  stepLine:    { width: 2, flex: 1, backgroundColor: 'rgba(0,0,0,0.08)', marginTop: 4, marginBottom: 4 },
  stepLineDone:{ backgroundColor: G.black },
  stepContent: { flex: 1, paddingLeft: 12, paddingTop: 2 },
  stepLabel:   { fontSize: 14, fontWeight: '600', color: G.light, paddingBottom: 14 },
  stepLabelActive: { color: G.black, fontWeight: '800' },

  routeCard: {
    marginHorizontal: 22, marginBottom: 14,
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, padding: 20,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden',
    ...G.shadowSm,
  },
  routeRow:  { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  dot:       { width: 12, height: 12, borderRadius: 6, marginRight: 14 },
  routeLine: { height: 1, backgroundColor: G.border, marginLeft: 20, marginVertical: 2 },
  routeText: { flex: 1, fontSize: 14, fontWeight: '600', color: G.dark },
  fareRow:   { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: G.border },
  fareLabel: { fontSize: 11, color: G.light, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 },
  fareValue: { fontSize: 16, fontWeight: '800', color: G.black },

  driverCard: {
    marginHorizontal: 22, marginBottom: 14,
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, padding: 18,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden',
    flexDirection: 'row', alignItems: 'center', gap: 14,
    ...G.shadowSm,
  },
  driverAvatar: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: G.bg, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: G.border,
  },
  driverName:  { fontSize: 16, fontWeight: '800', color: G.dark, marginBottom: 3 },
  driverSub:   { fontSize: 12, color: G.light, fontWeight: '500' },
  callBtn:     {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: G.bg, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: G.border,
  },

  cancelBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 22, marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 24, paddingVertical: 16,
    borderWidth: 1.5, borderColor: 'rgba(229,57,53,0.25)',
  },
  cancelText:  { fontSize: 15, fontWeight: '700', color: '#E53935' },
  liveNote:    { textAlign: 'center', fontSize: 11, color: G.light, marginTop: 14, fontWeight: '500' },

  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  stateText:   { fontSize: 15, color: G.light, fontWeight: '500' },
  goBackBtn:   { marginTop: 12, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: G.black, borderRadius: 14 },
  goBackText:  { color: G.white, fontWeight: '700', fontSize: 14 },
});
