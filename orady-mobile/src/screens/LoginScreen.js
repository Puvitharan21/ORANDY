import React, { useState, useRef } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  SafeAreaView, StatusBar, ScrollView,
  KeyboardAvoidingView, Platform, Animated,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useAuth } from '../context/AuthContext';
import GlassBg from '../components/GlassBg';

import { G } from '../theme';

function AnimBtn({ style, onPress, children, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn  = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start();
  const onOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 20 }).start();
  return (
    <TouchableOpacity onPressIn={onIn} onPressOut={onOut} onPress={onPress}
      activeOpacity={1} disabled={disabled}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function LoginScreen({ navigation, route }) {
  const { login } = useAuth();
  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe,   setRememberMe]   = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  
  const selectedRole = route.params?.role || 'student';

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) { setError('Please enter your email and password.'); return; }
    setLoading(true); setError('');
    const res = await login(email.trim(), password, selectedRole);
    setLoading(false);
    if (res.success) navigation.navigate('MainTabs');
    else setError(res.message || 'Login failed. Please check your credentials.');
  };

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={20} color={G.dark} />
          </TouchableOpacity>

          {/* Logo + Headings */}
          <View style={s.header}>
            <View style={s.logoCard}>
              <Text style={s.logoChar}>O</Text>
            </View>
            <Text style={s.title}>Welcome Back</Text>
            <Text style={s.subtitle}>Sign in to your ORADY account</Text>
          </View>

          {/* Glass form card */}
          <BlurView intensity={70} tint="light" style={s.formCard}>

            {!!error && (
              <View style={s.errorBox}>
                <Feather name="alert-circle" size={13} color={G.error} style={{ marginRight: 8 }} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}

            {/* Email */}
            <View style={s.field}>
              <Text style={s.label}>Email Address</Text>
              <View style={s.inputWrap}>
                <Feather name="mail" size={15} color={G.light} style={{ marginRight: 10 }} />
                <TextInput
                  style={s.input} placeholder="name@example.com" placeholderTextColor={G.light}
                  value={email} onChangeText={(t) => { setEmail(t); setError(''); }}
                  keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                />
              </View>
            </View>

            {/* Password */}
            <View style={s.field}>
              <Text style={s.label}>Password</Text>
              <View style={s.inputWrap}>
                <Feather name="lock" size={15} color={G.light} style={{ marginRight: 10 }} />
                <TextInput
                  style={s.input} placeholder="Enter your password" placeholderTextColor={G.light}
                  value={password} onChangeText={(t) => { setPassword(t); setError(''); }}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 4 }}>
                  <Feather name={showPassword ? 'eye-off' : 'eye'} size={15} color={G.light} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Remember + Forgot */}
            <View style={s.optRow}>
              <TouchableOpacity style={s.checkRow} onPress={() => setRememberMe(!rememberMe)}>
                <View style={[s.checkbox, rememberMe && s.checkboxOn]}>
                  {rememberMe && <Feather name="check" size={10} color={G.white} />}
                </View>
                <Text style={s.remText}>Remember me</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={s.forgotText}>Forgot password?</Text>
              </TouchableOpacity>
            </View>

            {/* CTA */}
            <AnimBtn style={[s.btn, loading && { opacity: 0.55 }]} onPress={handleLogin} disabled={loading}>
              <Text style={s.btnText}>{loading ? 'Signing in…' : 'Sign In'}</Text>
              {!loading && <Feather name="arrow-right" size={17} color={G.white} style={{ marginLeft: 8 }} />}
            </AnimBtn>

            <View style={s.divider}>
              <View style={s.divLine} /><Text style={s.divText}>or</Text><View style={s.divLine} />
            </View>

            <AnimBtn style={s.outlineBtn} onPress={() => navigation.navigate('RoleSelection', { nextScreen: 'SignUp' })}>
              <Text style={s.outlineBtnText}>Create an Account</Text>
            </AnimBtn>

          </BlurView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </GlassBg>
  );
}

const inputWrapBase = {
  flexDirection: 'row', alignItems: 'center',
  backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: 20,
  borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
  paddingHorizontal: 18, paddingVertical: 6,
};

const s = StyleSheet.create({
  safe:   { flex: 1 },
  scroll: { flexGrow: 1, padding: 22, paddingTop: 18 },

  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: G.white, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: G.border, marginBottom: 28,
    ...G.shadowSm,
  },

  header: { alignItems: 'center', marginBottom: 28 },
  logoCard: {
    width: 68, height: 68, borderRadius: 20, backgroundColor: G.black,
    justifyContent: 'center', alignItems: 'center', marginBottom: 18,
    borderWidth: 1, borderColor: G.borderLight,
    ...G.shadowDark,
  },
  logoChar: { fontSize: 34, fontWeight: '900', color: G.white },
  title:    { fontSize: 26, fontWeight: '800', color: G.black, marginBottom: 5 },
  subtitle: { fontSize: 13, color: G.light, fontWeight: '500' },

  formCard: {
    backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 36, padding: 28,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)', overflow: 'hidden',
    ...G.shadowLg,
  },

  errorBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF0F0', borderRadius: 10, padding: 12,
    marginBottom: 18, borderWidth: 1, borderColor: '#FFCCCC',
  },
  errorText: { fontSize: 13, color: G.error, fontWeight: '500', flex: 1 },

  field: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '700', color: G.dark, marginBottom: 8, letterSpacing: 0.3, textTransform: 'uppercase' },
  inputWrap: { ...inputWrapBase },
  input:  { flex: 1, fontSize: 15, color: G.dark, paddingVertical: 13, fontWeight: '500' },

  optRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 20, height: 20, borderRadius: 6,
    borderWidth: 1.5, borderColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center', alignItems: 'center', backgroundColor: G.white,
  },
  checkboxOn:  { backgroundColor: G.black, borderColor: G.black },
  remText:     { fontSize: 13, color: G.mid, fontWeight: '500' },
  forgotText:  { fontSize: 13, color: G.black, fontWeight: '700' },

  btn: {
    backgroundColor: 'rgba(24, 25, 28, 0.85)', borderRadius: 20, paddingVertical: 18,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
    marginBottom: 22,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)',
    ...G.shadowMd,
  },
  btnText: { color: G.white, fontSize: 16, fontWeight: '800', letterSpacing: 0.2 },

  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  divLine: { flex: 1, height: 1, backgroundColor: 'rgba(0,0,0,0.08)' },
  divText: { fontSize: 12, color: G.light, fontWeight: '600' },

  outlineBtn: {
    borderRadius: 30, borderWidth: 1.5, borderColor: G.border,
    paddingVertical: 16, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.4)',
  },
  outlineBtnText: { fontSize: 15, fontWeight: '700', color: G.dark },
});
