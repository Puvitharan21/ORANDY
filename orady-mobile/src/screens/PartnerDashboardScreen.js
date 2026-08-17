import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, StatusBar } from 'react-native';
import { Feather } from '@expo/vector-icons';
import GlassBg from '../components/GlassBg';
import { BlurView } from 'expo-blur';
import { useAuth } from '../context/AuthContext';
import { G } from '../theme';

export default function PartnerDashboardScreen({ navigation }) {
  const { user } = useAuth();
  
  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        
        <View style={s.header}>
          <Text style={s.title}>Partner Dashboard</Text>
          <Text style={s.subtitle}>Welcome back, {user?.name}</Text>
        </View>

        <View style={s.container}>
          <BlurView intensity={80} tint="light" style={s.card}>
            <View style={s.iconWrap}>
              <Feather name="bar-chart-2" size={32} color={G.dark} />
            </View>
            <Text style={s.cardTitle}>Coming Soon</Text>
            <Text style={s.cardDesc}>Overview stats and reports will appear here.</Text>
          </BlurView>
        </View>
      </SafeAreaView>
    </GlassBg>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 40, paddingBottom: 20 },
  title: { fontSize: 26, fontWeight: '800', color: G.black },
  subtitle: { fontSize: 14, color: G.mid, marginTop: 4 },
  container: { flex: 1, padding: 20 },
  card: {
    borderRadius: 24, padding: 30, alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)',
    ...G.shadowSm,
  },
  iconWrap: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: G.dark, marginBottom: 8 },
  cardDesc: { fontSize: 14, color: G.mid, textAlign: 'center' },
});
