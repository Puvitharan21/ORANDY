import React, { useState, useRef } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  SafeAreaView, StatusBar, ScrollView,
  KeyboardAvoidingView, Platform, Animated,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

import { G } from '../theme';

function AnimBtn({ style, onPress, children, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn  = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start();
  const onOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 20 }).start();
  return (
    <TouchableOpacity onPressIn={onIn} onPressOut={onOut} onPress={onPress} activeOpacity={1} disabled={disabled}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

const FIELDS = [
  { key: 'name',            label: 'Full Name',       icon: 'user',    placeholder: 'Your full name',       secure: false, keyboard: 'default' },
  { key: 'email',           label: 'Email Address',   icon: 'mail',    placeholder: 'name@example.com',     secure: false, keyboard: 'email-address' },
  { key: 'password',        label: 'Password',        icon: 'lock',    placeholder: 'At least 6 characters', secure: true,  keyboard: 'default' },
  { key: 'confirmPassword', label: 'Confirm Password',icon: 'lock',    placeholder: 'Repeat password',      secure: true,  keyboard: 'default' },
];

export default function SignUpScreen({ navigation, route }) {
  const { register } = useAuth();
  const [form,    setForm]    = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [show,    setShow]    = useState({ password: false, confirmPassword: false });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState(false);

  const selectedRole = route.params?.role || 'student';

  const update = (k, v) => { setForm(p => ({ ...p, [k]: v })); setError(''); };

  const handleRegister = async () => {
    const { name, email, password, confirmPassword } = form;
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) { setError('Please fill in all fields.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); setError('');
    const res = await register({ name: name.trim(), email: email.trim(), password, user_type: selectedRole });
    setLoading(false);
    if (res.success) setSuccess(true);
    else setError(res.message || 'Registration failed. Please try again.');
  };

  if (success) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor={G.bg} />
        <View style={s.successWrap}>
          <View style={s.successIcon}><Feather name="check" size={36} color={G.white} /></View>
          <Text style={s.successTitle}>Account Created!</Text>
          <Text style={s.successDesc}>Your account has been created. You can now log in to access ORADY services.</Text>
          <AnimBtn style={s.btn} onPress={() => navigation.navigate('RoleSelection', { nextScreen: 'Login' })}>
            <Text style={s.btnText}>Sign In Now</Text>
            <Feather name="arrow-right" size={17} color={G.white} style={{ marginLeft: 8 }} />
          </AnimBtn>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={G.bg} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={20} color={G.dark} />
          </TouchableOpacity>

          <View style={s.header}>
            <View style={s.logoCard}><Text style={s.logoChar}>O</Text></View>
            <Text style={s.title}>Create Account</Text>
            <Text style={s.subtitle}>Join ORADY today</Text>
          </View>

          <View style={s.formCard}>
            {!!error && (
              <View style={s.errorBox}>
                <Feather name="alert-circle" size={13} color={G.error} style={{ marginRight: 8 }} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}

            {FIELDS.map((f) => (
              <View key={f.key} style={s.field}>
                <Text style={s.label}>{f.label}</Text>
                <View style={s.inputWrap}>
                  <Feather name={f.icon} size={15} color={G.light} style={{ marginRight: 10 }} />
                  <TextInput
                    style={s.input}
                    placeholder={f.placeholder}
                    placeholderTextColor={G.light}
                    value={form[f.key]}
                    onChangeText={(t) => update(f.key, t)}
                    secureTextEntry={f.secure && !show[f.key]}
                    keyboardType={f.keyboard}
                    autoCapitalize={f.key === 'name' ? 'words' : 'none'}
                    autoCorrect={false}
                  />
                  {f.secure && (
                    <TouchableOpacity onPress={() => setShow(p => ({ ...p, [f.key]: !p[f.key] }))} style={{ padding: 4 }}>
                      <Feather name={show[f.key] ? 'eye-off' : 'eye'} size={15} color={G.light} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}

            <AnimBtn style={[s.btn, loading && { opacity: 0.55 }]} onPress={handleRegister} disabled={loading}>
              <Text style={s.btnText}>{loading ? 'Creating Account…' : 'Create Account'}</Text>
              {!loading && <Feather name="arrow-right" size={17} color={G.white} style={{ marginLeft: 8 }} />}
            </AnimBtn>

            <View style={s.divider}>
              <View style={s.divLine} /><Text style={s.divText}>already have an account?</Text><View style={s.divLine} />
            </View>

            <AnimBtn style={s.outlineBtn} onPress={() => navigation.navigate('RoleSelection', { nextScreen: 'Login' })}>
              <Text style={s.outlineBtnText}>Sign In</Text>
            </AnimBtn>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: G.bg },
  scroll: { flexGrow: 1, padding: 22, paddingTop: 18 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: G.white, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: G.border, marginBottom: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  header:   { alignItems: 'center', marginBottom: 28 },
  logoCard: {
    width: 68, height: 68, borderRadius: 20, backgroundColor: G.black,
    justifyContent: 'center', alignItems: 'center', marginBottom: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 20, elevation: 8,
  },
  logoChar: { fontSize: 34, fontWeight: '900', color: G.white },
  title:    { fontSize: 26, fontWeight: '800', color: G.black, marginBottom: 5 },
  subtitle: { fontSize: 13, color: G.light, fontWeight: '500' },
  formCard: {
    backgroundColor: G.white, borderRadius: 24, padding: 24,
    borderWidth: 1, borderColor: G.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 24, elevation: 6,
  },
  errorBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF0F0', borderRadius: 10, padding: 12, marginBottom: 18,
    borderWidth: 1, borderColor: '#FFCCCC',
  },
  errorText: { fontSize: 13, color: G.error, fontWeight: '500', flex: 1 },
  field:     { marginBottom: 14 },
  label:     { fontSize: 12, fontWeight: '700', color: G.dark, marginBottom: 8, letterSpacing: 0.3, textTransform: 'uppercase' },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: G.bg, borderRadius: 12,
    borderWidth: 1, borderColor: G.border,
    paddingHorizontal: 14, paddingVertical: 2,
  },
  input:      { flex: 1, fontSize: 15, color: G.dark, paddingVertical: 13, fontWeight: '500' },
  btn: {
    backgroundColor: G.black, borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
    marginTop: 6, marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 6,
  },
  btnText:    { color: G.white, fontSize: 16, fontWeight: '800' },
  divider:    { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  divLine:    { flex: 1, height: 1, backgroundColor: G.border },
  divText:    { fontSize: 11, color: G.light, fontWeight: '600' },
  outlineBtn: {
    borderRadius: 14, borderWidth: 1.5, borderColor: G.border,
    paddingVertical: 15, alignItems: 'center', backgroundColor: G.bg,
  },
  outlineBtnText: { fontSize: 15, fontWeight: '700', color: G.dark },
  successWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  successIcon: {
    width: 80, height: 80, borderRadius: 24, backgroundColor: G.black,
    justifyContent: 'center', alignItems: 'center', marginBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 20, elevation: 8,
  },
  successTitle: { fontSize: 26, fontWeight: '800', color: G.black, marginBottom: 10 },
  successDesc:  { fontSize: 14, color: G.mid, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
});
