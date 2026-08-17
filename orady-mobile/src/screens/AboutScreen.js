import React from 'react';
import {
  StyleSheet, Text, View, ScrollView,
  TouchableOpacity, SafeAreaView, StatusBar,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { G } from '../theme';

const PILLARS = [
  { icon: 'globe',   title: 'Economic Empowerment', desc: 'We create income opportunities for student riders, drivers, and merchant partners, helping everyone grow.' },
  { icon: 'shield',  title: 'Safer Everyday',        desc: 'Safety is our top priority. We use technology to track every ride and ensure quality in every order.' },
  { icon: 'users',   title: 'For Everyone',          desc: 'Whether you are a student or a working professional, ORADY is built to serve your everyday needs.' },
];

const STORY = [
  { tag: 'The Beginning', title: 'Born from a student need',    body: 'ORADY started as a small idea to help university students in Sri Lanka navigate daily challenges — from finding affordable food to getting safe rides home late at night. Founded in 2024, we set out to build the everyday everything app Sri Lanka deserves.' },
  { tag: 'Our Growth',    title: 'Expanding across Sri Lanka',  body: 'What began as a campus-focused service has grown into a nationwide platform serving thousands of users across Colombo, Kandy, Galle, and beyond. We partner with local restaurants, verified drivers, and trusted property managers.' },
  { tag: 'Our Future',    title: 'Driving Sri Lanka forward',   body: 'We are constantly evolving — adding new services and digital solutions. Our goal is to become the most trusted super-app in South Asia, built for and by Sri Lankans.' },
];

export default function AboutScreen({ navigation }) {
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={G.bg} />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Back */}
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={20} color={G.dark} />
        </TouchableOpacity>

        {/* Hero */}
        <View style={s.hero}>
          <View style={s.heroLogoWrap}>
            <View style={s.heroLogo}><Text style={s.heroLogoChar}>O</Text></View>
          </View>
          <Text style={s.heroTitle}>Driving Sri Lanka{'\n'}Forward</Text>
          <Text style={s.heroSub}>
            We are ORADY. The everyday everything app that brings meals, mobility, and solutions to millions of Sri Lankans.
          </Text>
        </View>

        {/* Pillars */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>What We Stand For</Text>
          {PILLARS.map((p, i) => (
            <View key={i} style={s.pillarCard}>
              <View style={s.pillarIcon}>
                <Feather name={p.icon} size={20} color={G.dark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.pillarTitle}>{p.title}</Text>
                <Text style={s.pillarDesc}>{p.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Mission */}
        <View style={s.missionCard}>
          <Text style={s.missionLabel}>Our Mission</Text>
          <Text style={s.missionText}>
            "To simplify and improve everyday life for Sri Lankans through technology — connecting people with safe rides, great food, and trusted places to stay."
          </Text>
        </View>

        {/* Story */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Our Story</Text>
          {STORY.map((st, i) => (
            <View key={i} style={s.storyCard}>
              <View style={s.storyTagRow}>
                <View style={s.storyTag}><Text style={s.storyTagText}>{st.tag}</Text></View>
              </View>
              <Text style={s.storyTitle}>{st.title}</Text>
              <Text style={s.storyBody}>{st.body}</Text>
            </View>
          ))}
        </View>

        {/* Stats */}
        <View style={s.statsRow}>
          {[{ val: '2024', label: 'Founded' }, { val: '3+', label: 'Services' }, { val: 'LK', label: 'Sri Lanka' }].map((st, i) => (
            <View key={i} style={[s.statCard, i > 0 && s.statCardBorder]}>
              <Text style={s.statVal}>{st.val}</Text>
              <Text style={s.statLabel}>{st.label}</Text>
            </View>
          ))}
        </View>

        {/* Contact */}
        <View style={s.contactCard}>
          <Text style={s.contactTitle}>Get in Touch</Text>
          {[
            { icon: 'mail',      label: 'support@orady.lk' },
            { icon: 'phone',     label: '+94 77 000 0000' },
            { icon: 'map-pin',   label: 'Colombo, Sri Lanka' },
          ].map((c, i) => (
            <View key={i} style={[s.contactRow, i < 2 && s.contactRowBorder]}>
              <View style={s.contactIcon}><Feather name={c.icon} size={16} color={G.dark} /></View>
              <Text style={s.contactLabel}>{c.label}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: G.bg },
  scroll: { padding: 22, paddingBottom: 120 },

  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: G.white, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: G.border, marginBottom: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },

  hero: { alignItems: 'center', marginBottom: 36 },
  heroLogoWrap: { marginBottom: 22 },
  heroLogo: {
    width: 80, height: 80, borderRadius: 24, backgroundColor: G.black,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 8,
  },
  heroLogoChar: { fontSize: 40, fontWeight: '900', color: G.white },
  heroTitle: { fontSize: 30, fontWeight: '900', color: G.black, textAlign: 'center', lineHeight: 38, marginBottom: 12, letterSpacing: -1 },
  heroSub:   { fontSize: 14, color: G.mid, textAlign: 'center', lineHeight: 22 },

  section:      { marginBottom: 28 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: G.black, marginBottom: 14, letterSpacing: -0.3 },

  pillarCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 14,
    backgroundColor: G.white, borderRadius: 16, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: G.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  pillarIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: G.bg,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: G.border,
  },
  pillarTitle: { fontSize: 15, fontWeight: '800', color: G.dark, marginBottom: 4 },
  pillarDesc:  { fontSize: 13, color: G.mid, lineHeight: 20 },

  missionCard: {
    backgroundColor: G.black, borderRadius: 20, padding: 24, marginBottom: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 6,
  },
  missionLabel: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.5)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 },
  missionText:  { fontSize: 16, color: G.white, lineHeight: 26, fontWeight: '500', fontStyle: 'italic' },

  storyCard: {
    backgroundColor: G.white, borderRadius: 16, padding: 18, marginBottom: 10,
    borderWidth: 1, borderColor: G.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  storyTagRow:  { marginBottom: 8 },
  storyTag:     { backgroundColor: G.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: G.border, alignSelf: 'flex-start' },
  storyTagText: { fontSize: 11, fontWeight: '700', color: G.mid, letterSpacing: 0.3 },
  storyTitle:   { fontSize: 16, fontWeight: '800', color: G.dark, marginBottom: 8 },
  storyBody:    { fontSize: 13, color: G.mid, lineHeight: 21 },

  statsRow: {
    flexDirection: 'row', backgroundColor: G.black, borderRadius: 20, marginBottom: 20, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 5,
  },
  statCard:       { flex: 1, alignItems: 'center', paddingVertical: 22 },
  statCardBorder: { borderLeftWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  statVal:        { fontSize: 22, fontWeight: '900', color: G.white, marginBottom: 4 },
  statLabel:      { fontSize: 11, color: 'rgba(255,255,255,0.45)', fontWeight: '600', letterSpacing: 0.3 },

  contactCard: {
    backgroundColor: G.white, borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: G.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  contactTitle:     { fontSize: 16, fontWeight: '800', color: G.black, marginBottom: 16 },
  contactRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 14 },
  contactRowBorder: { borderBottomWidth: 1, borderBottomColor: G.border },
  contactIcon: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: G.bg,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: G.border,
  },
  contactLabel: { fontSize: 14, fontWeight: '600', color: G.dark },
});
