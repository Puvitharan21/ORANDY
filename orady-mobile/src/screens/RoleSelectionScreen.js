import React, { useRef } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  SafeAreaView, StatusBar, Animated,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import GlassBg from '../components/GlassBg';
import { BlurView } from 'expo-blur';
import { G } from '../theme';

function AnimBtn({ style, onPress, children }) {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn  = () => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 30 }).start();
  const onOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 20 }).start();
  return (
    <TouchableOpacity onPressIn={onIn} onPressOut={onOut} onPress={onPress} activeOpacity={1}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

export default function RoleSelectionScreen({ navigation, route }) {
  const nextScreen = route.params?.nextScreen || 'Login';

  const selectRole = (role) => {
    navigation.navigate(nextScreen, { role });
  };

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="x" size={24} color={G.dark} />
        </TouchableOpacity>

        <View style={s.container}>
          <BlurView intensity={80} tint="light" style={s.card}>
            
            <View style={s.iconWrap}>
              <Feather name="user" size={32} color={G.dark} />
            </View>

            <Text style={s.title}>Select Profile</Text>
            <Text style={s.subtitle}>Select your profile to continue.</Text>

            <AnimBtn style={[s.roleBtn, { borderColor: '#2E7D32' }]} onPress={() => selectRole('student')}>
              <View style={[s.roleIcon, { backgroundColor: '#E8F5E9' }]}>
                <Feather name="book" size={22} color="#2E7D32" />
              </View>
              <View style={s.roleTextWrap}>
                <Text style={s.roleTitle}>I am a Student</Text>
                <Text style={s.roleDesc}>Find rooms & food around campus</Text>
              </View>
              <Feather name="chevron-right" size={20} color="#2E7D32" />
            </AnimBtn>

            <AnimBtn style={[s.roleBtn, { borderColor: '#1565C0' }]} onPress={() => selectRole('worker')}>
              <View style={[s.roleIcon, { backgroundColor: '#E3F2FD' }]}>
                <Feather name="briefcase" size={22} color="#1565C0" />
              </View>
              <View style={s.roleTextWrap}>
                <Text style={s.roleTitle}>I am a Worker</Text>
                <Text style={s.roleDesc}>Services based on your location</Text>
              </View>
              <Feather name="chevron-right" size={20} color="#1565C0" />
            </AnimBtn>

            <View style={s.divider} />
            <TouchableOpacity style={s.partnerLink} onPress={() => selectRole('partner')}>
              <Text style={s.partnerText}>Want to grow with us? Become a Partner</Text>
            </TouchableOpacity>
            
          </BlurView>
        </View>

      </SafeAreaView>
    </GlassBg>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  backBtn: {
    position: 'absolute', top: 50, right: 20, zIndex: 10,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.9)',
    ...G.shadowSm,
  },
  container: {
    flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  card: {
    width: '100%', borderRadius: 32, padding: 24, paddingVertical: 32,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    ...G.shadowLg,
  },
  iconWrap: {
    width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
    borderWidth: 1, borderColor: G.border,
  },
  title: { fontSize: 24, fontWeight: '800', color: G.black, marginBottom: 6 },
  subtitle: { fontSize: 14, color: G.mid, marginBottom: 32 },

  roleBtn: {
    flexDirection: 'row', alignItems: 'center', width: '100%',
    backgroundColor: G.white, borderRadius: 24, padding: 18, marginBottom: 16,
    borderWidth: 1.5,
    ...G.shadowSm,
  },
  roleIcon: {
    width: 52, height: 52, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center', marginRight: 16,
  },
  roleTextWrap: { flex: 1 },
  roleTitle: { fontSize: 16, fontWeight: '800', color: G.black, marginBottom: 2 },
  roleDesc: { fontSize: 12, color: G.light, fontWeight: '500' },

  divider: { width: '100%', height: 1, backgroundColor: G.border, marginVertical: 24 },
  partnerLink: { paddingVertical: 8 },
  partnerText: { fontSize: 14, fontWeight: '700', color: G.primary || '#1565C0', textAlign: 'center' },
});
