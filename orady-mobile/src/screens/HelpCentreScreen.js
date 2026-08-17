import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView,
  TouchableOpacity, SafeAreaView, StatusBar, TextInput, Linking,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { G } from '../theme';

const FAQS = [
  { q: 'How do I book a ride?',                 a: 'Go to the Rides tab, enter your pickup and destination, choose your vehicle type, and tap "Request". A driver will be assigned shortly.' },
  { q: 'How do I order food?',                  a: 'Open the Food tab, browse restaurants, select your items, and place your order. Track delivery in real time.' },
  { q: 'How do I find a room?',                 a: 'Visit the Rooms tab, filter by type and location, then tap "Book Inspection / Reserve" on your preferred listing.' },
  { q: 'Is my payment secure?',                 a: 'Yes. All transactions are encrypted and processed through certified payment gateways.' },
  { q: 'Can I cancel a booking?',               a: 'You can cancel up to a certain time before the service starts. Cancellation policies vary per service.' },
  { q: 'How do I contact a driver or restaurant?', a: 'Once a booking is confirmed, you will find contact details in your order summary screen.' },
  { q: 'Are all rooms verified?',               a: 'We perform verification checks on listed properties. Look for the "Verified" badge on room cards.' },
];

const CHANNELS = [
  { icon: 'mail',        label: 'Email Support',  value: 'support@orady.lk',   action: () => Linking.openURL('mailto:support@orady.lk') },
  { icon: 'message-circle', label: 'Live Chat',  value: 'Chat with us now',    action: () => {} },
  { icon: 'phone',       label: 'Call Us',        value: '+94 77 000 0000',    action: () => Linking.openURL('tel:+9477000000') },
];

export default function HelpCentreScreen({ navigation }) {
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [message,     setMessage]     = useState('');

  const toggle = (i) => setExpandedIdx(expandedIdx === i ? null : i);

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={G.bg} />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Back */}
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={20} color={G.dark} />
        </TouchableOpacity>

        {/* Header */}
        <View style={s.header}>
          <View style={s.headerIcon}>
            <Feather name="help-circle" size={32} color={G.white} />
          </View>
          <Text style={s.headerTitle}>Help Centre</Text>
          <Text style={s.headerSub}>Find answers or contact our support team</Text>
        </View>

        {/* Contact channels */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Contact Support</Text>
          <View style={s.channelCard}>
            {CHANNELS.map((ch, i) => (
              <TouchableOpacity
                key={i}
                style={[s.channelRow, i < CHANNELS.length - 1 && s.channelRowBorder]}
                onPress={ch.action}
                activeOpacity={0.7}
              >
                <View style={s.channelIcon}>
                  <Feather name={ch.icon} size={18} color={G.dark} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.channelLabel}>{ch.label}</Text>
                  <Text style={s.channelValue}>{ch.value}</Text>
                </View>
                <Feather name="chevron-right" size={16} color={G.light} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* FAQ */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Frequently Asked Questions</Text>
          {FAQS.map((faq, i) => (
            <View key={i} style={[s.faqCard, { marginBottom: 8 }]}>
              <TouchableOpacity style={s.faqHeader} onPress={() => toggle(i)} activeOpacity={0.8}>
                <Text style={s.faqQ}>{faq.q}</Text>
                <Feather name={expandedIdx === i ? 'chevron-up' : 'chevron-down'} size={17} color={G.mid} />
              </TouchableOpacity>
              {expandedIdx === i && (
                <View style={s.faqBody}>
                  <View style={s.faqDivider} />
                  <Text style={s.faqA}>{faq.a}</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Message form */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Send a Message</Text>
          <View style={s.formCard}>
            <Text style={s.formLabel}>Describe your issue</Text>
            <TextInput
              style={s.textarea}
              placeholder="Tell us what you need help with…"
              placeholderTextColor={G.light}
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={[s.sendBtn, !message.trim() && { opacity: 0.45 }]}
              disabled={!message.trim()}
              activeOpacity={0.85}
            >
              <Feather name="send" size={16} color={G.white} style={{ marginRight: 8 }} />
              <Text style={s.sendBtnText}>Send Message</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* App info */}
        <View style={s.infoRow}>
          <Feather name="info" size={13} color={G.light} style={{ marginRight: 6 }} />
          <Text style={s.infoText}>ORADY Mobile v1.0.0 · support@orady.lk</Text>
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

  header: { alignItems: 'center', marginBottom: 32 },
  headerIcon: {
    width: 72, height: 72, borderRadius: 22, backgroundColor: G.black,
    justifyContent: 'center', alignItems: 'center', marginBottom: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 20, elevation: 8,
  },
  headerTitle: { fontSize: 26, fontWeight: '900', color: G.black, marginBottom: 6 },
  headerSub:   { fontSize: 13, color: G.mid, textAlign: 'center' },

  section:      { marginBottom: 28 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: G.black, marginBottom: 14, letterSpacing: -0.2 },

  channelCard: {
    backgroundColor: G.white, borderRadius: 20, overflow: 'hidden',
    borderWidth: 1, borderColor: G.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  channelRow:       { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 14 },
  channelRowBorder: { borderBottomWidth: 1, borderBottomColor: G.border },
  channelIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: G.bg,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: G.border,
  },
  channelLabel: { fontSize: 14, fontWeight: '700', color: G.dark, marginBottom: 2 },
  channelValue: { fontSize: 12, color: G.light, fontWeight: '500' },

  faqCard: {
    backgroundColor: G.white, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: G.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  faqHeader:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 12 },
  faqQ:       { flex: 1, fontSize: 14, fontWeight: '700', color: G.dark, lineHeight: 20 },
  faqBody:    { paddingHorizontal: 16, paddingBottom: 16 },
  faqDivider: { height: 1, backgroundColor: G.border, marginBottom: 12 },
  faqA:       { fontSize: 13, color: G.mid, lineHeight: 21 },

  formCard: {
    backgroundColor: G.white, borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: G.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  formLabel: { fontSize: 12, fontWeight: '700', color: G.dark, marginBottom: 10, letterSpacing: 0.3, textTransform: 'uppercase' },
  textarea:  {
    backgroundColor: G.bg, borderRadius: 12, padding: 14,
    fontSize: 14, color: G.dark, lineHeight: 22, minHeight: 110,
    borderWidth: 1, borderColor: G.border, marginBottom: 16,
    fontWeight: '500',
  },
  sendBtn: {
    backgroundColor: G.black, borderRadius: 12, paddingVertical: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 10, elevation: 5,
  },
  sendBtnText: { color: G.white, fontSize: 15, fontWeight: '800' },

  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  infoText: { fontSize: 12, color: G.light, fontWeight: '500' },
});
