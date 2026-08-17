import React, { useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, Animated,
  SafeAreaView, StatusBar, Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

/* ── Design tokens ─────────────────────────────────── */
import { G } from '../theme';

export default function LoadingScreen({ message = 'Loading ORADY...' }) {
  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const slideAnim  = useRef(new Animated.Value(-width * 0.5)).current;
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse
    Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.05, duration: 1100, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 0.95, duration: 1100, useNativeDriver: true }),
    ])).start();

    // Progress shimmer
    Animated.loop(Animated.sequence([
      Animated.timing(slideAnim, { toValue: width * 0.8, duration: 1400, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -width * 0.5, duration: 0, useNativeDriver: true }),
    ])).start();

    // Fade in
    Animated.timing(fadeAnim, { toValue: 1, duration: 700, delay: 250, useNativeDriver: true }).start();

    // Shine loop on logo
    Animated.loop(Animated.sequence([
      Animated.timing(shimmerAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
      Animated.timing(shimmerAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ])).start();
  }, []);

  const shineTranslate = shimmerAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [-80, 80],
  });

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={G.bg} />

      {/* Logo card — glass morphism */}
      <Animated.View style={[s.cardWrap, { transform: [{ scale: pulseAnim }] }]}>
        <View style={s.glassCard}>
          {/* Shine sweep */}
          <Animated.View
            style={[s.shine, { transform: [{ translateX: shineTranslate }, { rotate: '20deg' }] }]}
          />
          <Text style={s.logoChar}>O</Text>
        </View>
      </Animated.View>

      <Animated.View style={[s.textWrap, { opacity: fadeAnim }]}>
        <Text style={s.appName}>ORADY</Text>
        <Text style={s.tagline}>The Everyday Everything App</Text>
      </Animated.View>

      {/* Progress track */}
      <View style={s.track}>
        <Animated.View
          style={[s.fill, { transform: [{ translateX: slideAnim }] }]}
        />
      </View>

      <Animated.Text style={[s.status, { opacity: fadeAnim }]}>
        {message}
      </Animated.Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex:            1,
    backgroundColor: G.bg,
    alignItems:      'center',
    justifyContent:  'center',
  },
  cardWrap: {
    marginBottom:  28,
    shadowColor:   G.black,
    shadowOffset:  { width: 0, height: 16 },
    shadowOpacity: 0.14,
    shadowRadius:  32,
    elevation:     12,
  },
  glassCard: {
    width:           100,
    height:          100,
    borderRadius:    28,
    backgroundColor: G.black,
    justifyContent:  'center',
    alignItems:      'center',
    overflow:        'hidden',
    borderWidth:     1,
    borderColor:     'rgba(255,255,255,0.1)',
  },
  shine: {
    position:        'absolute',
    top:             -30,
    width:           40,
    height:          160,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  logoChar: {
    fontSize:   52,
    fontWeight: '900',
    color:      '#FFFFFF',
    letterSpacing: -2,
  },
  textWrap: {
    alignItems:   'center',
    marginBottom: 48,
  },
  appName: {
    fontSize:      32,
    fontWeight:    '900',
    color:         G.black,
    letterSpacing: -1.5,
    marginBottom:  5,
  },
  tagline: {
    fontSize:     12,
    fontWeight:   '500',
    color:        G.mid,
    letterSpacing: 0.5,
  },
  track: {
    width:           180,
    height:          2,
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius:    1,
    overflow:        'hidden',
    marginBottom:    14,
  },
  fill: {
    width:           90,
    height:          2,
    backgroundColor: G.black,
    borderRadius:    1,
  },
  status: {
    fontSize:   11,
    fontWeight: '600',
    color:      G.light,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
