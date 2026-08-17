import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';
import { BlurView } from 'expo-blur';
import { G } from '../theme';

const { width, height } = Dimensions.get('window');

export default function GlassBg({ children }) {
  const anim1 = useRef(new Animated.Value(0)).current;
  const anim2 = useRef(new Animated.Value(0)).current;
  const anim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createLoop = (anim, duration) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true })
        ])
      ).start();
    };
    createLoop(anim1, 14000);
    createLoop(anim2, 18000);
    createLoop(anim3, 22000);
  }, []);

  const trans1 = {
    transform: [
      { translateX: anim1.interpolate({ inputRange: [0, 1], outputRange: [0, 80] }) },
      { translateY: anim1.interpolate({ inputRange: [0, 1], outputRange: [0, 60] }) },
      { scale: anim1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) },
    ]
  };
  const trans2 = {
    transform: [
      { translateX: anim2.interpolate({ inputRange: [0, 1], outputRange: [0, -60] }) },
      { translateY: anim2.interpolate({ inputRange: [0, 1], outputRange: [0, -90] }) },
      { scale: anim2.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] }) },
    ]
  };
  const trans3 = {
    transform: [
      { translateX: anim3.interpolate({ inputRange: [0, 1], outputRange: [0, 90] }) },
      { translateY: anim3.interpolate({ inputRange: [0, 1], outputRange: [0, -40] }) },
      { scale: anim3.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) },
    ]
  };

  return (
    <View style={s.container}>
      {/* Liquid Background Orbs */}
      <Animated.View style={[s.orb, s.orb1, trans1]} />
      <Animated.View style={[s.orb, s.orb2, trans2]} />
      <Animated.View style={[s.orb, s.orb3, trans3]} />
      
      {/* Full screen blur to frost the liquid orbs */}
      <BlurView intensity={90} tint="light" style={StyleSheet.absoluteFill} />
      
      {/* Actual Screen Content */}
      <View style={s.content}>
        {children}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F3F8' },
  content:   { flex: 1 },
  orb: {
    position: 'absolute', borderRadius: 9999, opacity: 0.7,
  },
  orb1: {
    width: width * 1.1, height: width * 1.1,
    backgroundColor: '#E2E8F0',
    top: -width * 0.3, left: -width * 0.3,
  },
  orb2: {
    width: width * 1.2, height: width * 1.2,
    backgroundColor: '#FFFFFF',
    top: height * 0.25, right: -width * 0.4,
  },
  orb3: {
    width: width * 1.1, height: width * 1.1,
    backgroundColor: '#D9E2EE',
    bottom: -width * 0.2, left: -width * 0.3,
  },
});
