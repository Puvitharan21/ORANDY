import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, Alert, TextInput, Animated,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import GlassBg from '../components/GlassBg';
import { useAuth } from '../context/AuthContext';
import { authAPI, ridesAPI, foodAPI, roomsAPI } from '../services/api';
import { G } from '../theme';

function AnimBtn({ style, onPress, children, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <TouchableOpacity
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start()}
      onPress={onPress} activeOpacity={1} disabled={disabled}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

const MENU_ITEMS = [
  { key: 'info',     icon: 'user',          label: 'Personal Info',        action: null },
  { key: 'history',  icon: 'clock',         label: 'Order & Ride History', action: null },
  { key: 'notifs',   icon: 'bell',          label: 'Notifications',        action: null },
  { key: 'password', icon: 'lock',          label: 'Change Password',      action: 'changePassword' },
  { key: 'help',     icon: 'help-circle',   label: 'Help & Support',       action: 'helpCentre' },
  { key: 'about',    icon: 'info',          label: 'About ORADY',          action: 'about' },
];

const STATS = [
  { icon: 'navigation', label: 'Rides',    count: '—' },
  { icon: 'coffee',     label: 'Orders',   count: '—' },
  { icon: 'grid',       label: 'Bookings', count: '—' },
];

const BENEFITS = [
  { icon: 'navigation', text: 'Book rides anytime, anywhere' },
  { icon: 'coffee',     text: 'Order food from top restaurants' },
  { icon: 'grid',       text: 'Find verified student rooms' },
];

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [showPwForm,      setShowPwForm]      = useState(false);
  const [passwordData,    setPasswordData]    = useState({ current: '', new: '', confirm: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [stats,           setStats]           = useState({ rides: '—', orders: '—', bookings: '—' });

  // Fetch real stats once user is loaded
  useEffect(() => {
    if (!user?.id) return;
    const fetchStats = async () => {
      try {
        const [ridesRes, ordersRes] = await Promise.all([
          ridesAPI.getHistory(user.id).catch(() => null),
          foodAPI.getUserOrders(user.id).catch(() => null),
        ]);
        const rideCount  = ridesRes?.data?.trips?.length  ?? '—';
        const orderCount = Array.isArray(ordersRes?.data) ? ordersRes.data.length : '—';
        let bookingCount = '—';
        if (user.phone) {
          const bookRes = await roomsAPI.getUserBookings(user.phone).catch(() => null);
          bookingCount = Array.isArray(bookRes?.data) ? bookRes.data.length : '—';
        }
        setStats({ rides: rideCount, orders: orderCount, bookings: bookingCount });
      } catch {}
    };
    fetchStats();
  }, [user?.id, user?.phone]);

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const handleChangePassword = async () => {
    const { current, new: newPw, confirm } = passwordData;
    if (!current || !newPw || !confirm) { Alert.alert('Error', 'Please fill in all password fields.'); return; }
    if (newPw !== confirm) { Alert.alert('Error', 'New passwords do not match.'); return; }
    if (newPw.length < 6)  { Alert.alert('Error', 'Password must be at least 6 characters.'); return; }
    setPasswordLoading(true);
    try {
      const res = await authAPI.changePassword({ currentPassword: current, newPassword: newPw });
      if (res.data?.success) {
        Alert.alert('Success', 'Your password has been updated.');
        setShowPwForm(false);
        setPasswordData({ current: '', new: '', confirm: '' });
      } else {
        Alert.alert('Error', res.data?.error || 'Failed to change password.');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.error || 'Unable to connect to server.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleMenuAction = (action) => {
    if (action === 'changePassword') setShowPwForm(!showPwForm);
    else if (action === 'helpCentre') navigation.navigate('HelpCentre');
    else if (action === 'about')      navigation.navigate('About');
  };

  /* ── GUEST ─────────────────────────────────────── */
  if (!user) {
    return (
      <GlassBg>
        <SafeAreaView style={s.safe}>
          <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
          <ScrollView contentContainerStyle={s.guestScroll} showsVerticalScrollIndicator={false}>
          <View style={s.guestHeader}>
            <View style={s.logoMark}><Text style={s.logoChar}>O</Text></View>
            <Text style={s.guestTitle}>Welcome to ORADY</Text>
            <Text style={s.guestDesc}>Login or create an account to access rides, food orders & room bookings.</Text>
          </View>
          <AnimBtn style={s.btn} onPress={() => navigation.navigate('RoleSelection', { nextScreen: 'Login' })}>
            <Text style={s.btnText}>Sign In</Text>
            <Feather name="arrow-right" size={17} color={G.white} style={{ marginLeft: 8 }} />
          </AnimBtn>
          <AnimBtn style={s.outlineBtn} onPress={() => navigation.navigate('RoleSelection', { nextScreen: 'SignUp' })}>
            <Text style={s.outlineBtnText}>Create Account</Text>
          </AnimBtn>
          <View style={s.benefitsList}>
            {BENEFITS.map((b, i) => (
              <View key={i} style={s.benefitRow}>
                <View style={s.benefitIcon}><Feather name={b.icon} size={16} color={G.dark} /></View>
                <Text style={s.benefitText}>{b.text}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </GlassBg>
    );
  }

  /* ── LOGGED IN ────────────────────────────────── */
  const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U';
  const userType = (user.user_type || user.type || 'Student').toUpperCase();

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Profile hero */}
        <BlurView intensity={70} tint="dark" style={s.profileCard}>
          <View style={s.avatar}><Text style={s.avatarText}>{initials}</Text></View>
          <Text style={s.userName}>{user.name || 'User'}</Text>
          <Text style={s.userEmail}>{user.email || ''}</Text>
          <View style={s.roleBadge}><Text style={s.roleText}>{userType}</Text></View>
        </BlurView>

        {/* Stats */}
        <BlurView intensity={70} tint="light" style={s.statsRow}>
          {[
            { icon: 'navigation', label: 'Rides',    count: stats.rides    },
            { icon: 'coffee',     label: 'Orders',   count: stats.orders   },
            { icon: 'grid',       label: 'Bookings', count: stats.bookings },
          ].map((st, i) => (
            <View key={i} style={[s.statCard, i === 1 && s.statCardMid]}>
              <View style={s.statIcon}><Feather name={st.icon} size={18} color={G.dark} /></View>
              <Text style={s.statCount}>{st.count}</Text>
              <Text style={s.statLabel}>{st.label}</Text>
            </View>
          ))}
        </BlurView>

        {/* Menu */}
        <BlurView intensity={70} tint="light" style={s.menuCard}>
          <Text style={s.menuSectionTitle}>Account Options</Text>
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.key}
              style={[s.menuRow, i < MENU_ITEMS.length - 1 && s.menuRowBorder]}
              onPress={() => handleMenuAction(item.action)}
              activeOpacity={0.7}
            >
              <View style={s.menuIconWrap}><Feather name={item.icon} size={17} color={G.dark} /></View>
              <Text style={s.menuLabel}>{item.label}</Text>
              <Feather name="chevron-right" size={16} color={G.light} />
            </TouchableOpacity>
          ))}
        </BlurView>

        {/* Password change form */}
        {showPwForm && (
          <BlurView intensity={70} tint="light" style={s.pwCard}>
            <Text style={s.pwTitle}>Change Password</Text>
            {[
              { label: 'Current Password', key: 'current', placeholder: '••••••••' },
              { label: 'New Password',     key: 'new',     placeholder: 'At least 6 characters' },
              { label: 'Confirm Password', key: 'confirm', placeholder: '••••••••' },
            ].map((f) => (
              <View key={f.key} style={s.pwField}>
                <Text style={s.pwLabel}>{f.label}</Text>
                <View style={s.pwInputWrap}>
                  <Feather name="lock" size={14} color={G.light} style={{ marginRight: 8 }} />
                  <TextInput
                    style={s.pwInput} placeholder={f.placeholder} placeholderTextColor={G.light}
                    value={passwordData[f.key]}
                    onChangeText={(t) => setPasswordData(p => ({ ...p, [f.key]: t }))}
                    secureTextEntry
                  />
                </View>
              </View>
            ))}
            <View style={s.pwBtnRow}>
              <TouchableOpacity style={s.pwCancelBtn} onPress={() => { setShowPwForm(false); setPasswordData({ current: '', new: '', confirm: '' }); }}>
                <Text style={s.pwCancelText}>Cancel</Text>
              </TouchableOpacity>
              <AnimBtn style={[s.pwSaveBtn, passwordLoading && { opacity: 0.55 }]} onPress={handleChangePassword} disabled={passwordLoading}>
                <Text style={s.pwSaveText}>{passwordLoading ? 'Saving…' : 'Save'}</Text>
              </AnimBtn>
            </View>
          </BlurView>
        )}

        {/* Logout */}
        <AnimBtn style={s.logoutBtn} onPress={handleLogout}>
          <Feather name="log-out" size={17} color={G.black} style={{ marginRight: 10 }} />
          <Text style={s.logoutText}>Log Out</Text>
        </AnimBtn>

        <Text style={s.versionText}>ORADY Mobile v1.0.0</Text>

      </ScrollView>
    </SafeAreaView>
  </GlassBg>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1 },
  scroll:     { padding: 20, paddingBottom: 120 },
  guestScroll: { padding: 22, paddingTop: 40, paddingBottom: 120 },

  /* Guest */
  guestHeader: { alignItems: 'center', marginBottom: 32 },
  logoMark: {
    width: 72, height: 72, borderRadius: 20, backgroundColor: G.black,
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 20, elevation: 8,
  },
  logoChar:   { fontSize: 36, fontWeight: '900', color: G.white },
  guestTitle: { fontSize: 24, fontWeight: '800', color: G.black, marginBottom: 10 },
  guestDesc:  { fontSize: 14, color: G.mid, textAlign: 'center', lineHeight: 22 },
  btn: {
    backgroundColor: G.black, borderRadius: 14, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 6,
  },
  btnText:    { color: G.white, fontSize: 16, fontWeight: '800' },
  outlineBtn: {
    borderRadius: 14, borderWidth: 1.5, borderColor: G.border,
    paddingVertical: 15, alignItems: 'center', backgroundColor: G.bg, marginBottom: 28,
  },
  outlineBtnText: { fontSize: 15, fontWeight: '700', color: G.dark },
  benefitsList: { gap: 12 },
  benefitRow:   { flexDirection: 'row', alignItems: 'center', gap: 14 },
  benefitIcon:  {
    width: 40, height: 40, borderRadius: 12, backgroundColor: G.white,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: G.border,
  },
  benefitText: { fontSize: 14, color: G.dark, fontWeight: '500', flex: 1 },

  /* Profile card */
  profileCard: {
    backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 32, padding: 28, alignItems: 'center',
    marginBottom: 16, borderWidth: 1.5, borderColor: G.borderLight,
    ...G.shadowDark,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)', marginBottom: 14,
  },
  avatarText: { fontSize: 26, fontWeight: '800', color: G.white },
  userName:   { fontSize: 22, fontWeight: '800', color: G.white, marginBottom: 4 },
  userEmail:  { fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 12, fontWeight: '500' },
  roleBadge:  { backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 100, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  roleText:   { color: G.white, fontSize: 11, fontWeight: '800', letterSpacing: 1 },

  /* Stats */
  statsRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', overflow: 'hidden',
    ...G.shadowSm,
  },
  statCard:    { flex: 1, alignItems: 'center', padding: 18 },
  statCardMid: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: G.border },
  statIcon:    { marginBottom: 8 },
  statCount:   { fontSize: 18, fontWeight: '900', color: G.black, marginBottom: 2 },
  statLabel:   { fontSize: 11, color: G.light, fontWeight: '600' },

  /* Menu */
  menuCard: {
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, padding: 20, marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    ...G.shadowSm,
  },
  menuSectionTitle: { fontSize: 12, fontWeight: '700', color: G.light, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 14 },
  menuRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 14 },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: G.border },
  menuIconWrap:  { width: 36, height: 36, borderRadius: 10, backgroundColor: G.bg, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: G.border },
  menuLabel:     { flex: 1, fontSize: 15, fontWeight: '600', color: G.dark },

  /* Password form */
  pwCard: {
    backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 28, padding: 20, marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    ...G.shadowSm,
  },
  pwTitle:    { fontSize: 16, fontWeight: '800', color: G.black, marginBottom: 16 },
  pwField:    { marginBottom: 14 },
  pwLabel:    { fontSize: 12, fontWeight: '700', color: G.dark, marginBottom: 8, letterSpacing: 0.3, textTransform: 'uppercase' },
  pwInputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: 20, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', paddingHorizontal: 16, paddingVertical: 4 },
  pwInput:    { flex: 1, fontSize: 15, color: G.dark, paddingVertical: 12, fontWeight: '500' },
  pwBtnRow:   { flexDirection: 'row', gap: 10, marginTop: 6 },
  pwCancelBtn: { flex: 1, borderRadius: 12, borderWidth: 1, borderColor: G.border, paddingVertical: 13, alignItems: 'center', backgroundColor: G.bg },
  pwCancelText: { fontSize: 14, fontWeight: '700', color: G.dark },
  pwSaveBtn:   { flex: 1, borderRadius: 12, backgroundColor: G.black, paddingVertical: 13, alignItems: 'center' },
  pwSaveText:  { fontSize: 14, fontWeight: '800', color: G.white },

  /* Logout */
  logoutBtn: {
    borderRadius: 24, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)',
    paddingVertical: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.4)', marginBottom: 20,
    ...G.shadowSm,
  },
  logoutText:  { fontSize: 15, fontWeight: '700', color: G.black },
  versionText: { fontSize: 12, color: G.light, textAlign: 'center', fontWeight: '500', marginBottom: 20 },
});
