import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, StatusBar, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import GlassBg from '../components/GlassBg';
import { BlurView } from 'expo-blur';
import { useAuth } from '../context/AuthContext';
import { partnerAPI } from '../services/api';
import { G } from '../theme';

export default function PartnerRoomsDashboard({ navigation }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' or 'rooms'

  useEffect(() => {
    if (user?.id) fetchDashboard();
  }, [user]);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [roomsData, bookingsData] = await partnerAPI.getRoomsDashboard(user.id);
      if (roomsData.data) {
        setRooms(roomsData.data);
      }
      if (bookingsData.data) {
        setBookings(bookingsData.data);
      }
    } catch (e) {
      console.log('Error fetching rooms dashboard', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBooking = async (bookingId, status) => {
    try {
      await partnerAPI.updateBookingStatus(bookingId, status);
      fetchDashboard();
    } catch (e) {
      alert('Failed to update booking');
    }
  };

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        
        <View style={s.header}>
          <Text style={s.title}>Rooms Management</Text>
          <Text style={s.subtitle}>Manage your rooms and bookings</Text>
        </View>

        <View style={s.tabs}>
          <TouchableOpacity style={[s.tab, activeTab === 'bookings' && s.activeTab]} onPress={() => setActiveTab('bookings')}>
            <Text style={[s.tabText, activeTab === 'bookings' && s.activeTabText]}>Requests ({bookings.filter(b => b.status === 'pending').length})</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.tab, activeTab === 'rooms' && s.activeTab]} onPress={() => setActiveTab('rooms')}>
            <Text style={[s.tabText, activeTab === 'rooms' && s.activeTabText]}>My Rooms ({rooms.length})</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
          {loading ? (
            <View style={s.center}>
              <Feather name="loader" size={24} color={G.mid} />
              <Text style={{ marginTop: 10, color: G.mid }}>Loading dashboard...</Text>
            </View>
          ) : activeTab === 'bookings' ? (
            bookings.length === 0 ? (
              <View style={s.center}>
                <Feather name="inbox" size={40} color={G.light} />
                <Text style={{ marginTop: 15, color: G.mid }}>No booking requests.</Text>
              </View>
            ) : (
              bookings.map(booking => (
                <BlurView intensity={70} tint="light" style={s.card} key={booking.id}>
                  <View style={s.orderHeader}>
                    <Text style={s.orderId}>{booking.guest_name}</Text>
                    <View style={s.statusBadge}>
                      <Text style={s.statusText}>{booking.status}</Text>
                    </View>
                  </View>
                  <Text style={{ color: G.mid, marginBottom: 5 }}>Phone: {booking.guest_phone}</Text>
                  <Text style={{ color: G.mid, marginBottom: 5 }}>Check-in: {booking.check_in}</Text>
                  
                  {booking.status === 'pending' && (
                    <View style={s.actionRow}>
                      <TouchableOpacity style={[s.btn, { backgroundColor: '#FF3B30' }]} onPress={() => handleUpdateBooking(booking.id, 'rejected')}>
                        <Text style={s.btnText}>Reject</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[s.btn, { backgroundColor: '#34C759' }]} onPress={() => handleUpdateBooking(booking.id, 'confirmed')}>
                        <Text style={s.btnText}>Confirm</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </BlurView>
              ))
            )
          ) : (
            rooms.length === 0 ? (
              <View style={s.center}>
                <Feather name="grid" size={40} color={G.light} />
                <Text style={{ marginTop: 15, color: G.mid }}>No rooms listed.</Text>
              </View>
            ) : (
              rooms.map(room => (
                <BlurView intensity={70} tint="light" style={[s.card, { flexDirection: 'row', alignItems: 'center' }]} key={room.id}>
                  <View style={s.menuImg}>
                    <Feather name="image" size={24} color={G.light} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={s.menuName}>{room.title}</Text>
                    <Text style={s.menuCat}>{room.type} • {room.location}</Text>
                  </View>
                  <Text style={s.menuPrice}>{room.price}</Text>
                </BlurView>
              ))
            )
          )}
        </ScrollView>
      </SafeAreaView>
    </GlassBg>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 40, paddingBottom: 15 },
  title: { fontSize: 26, fontWeight: '800', color: G.black },
  subtitle: { fontSize: 14, color: G.mid, marginTop: 4 },
  tabs: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 10 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  activeTab: { borderBottomColor: G.primary },
  tabText: { fontSize: 14, fontWeight: '600', color: G.mid },
  activeTabText: { color: G.primary },
  container: { padding: 20, paddingBottom: 100 },
  center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  card: {
    borderRadius: 20, padding: 20, marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)',
    ...G.shadowSm,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  orderId: { fontSize: 16, fontWeight: '700', color: G.dark },
  statusBadge: { backgroundColor: 'rgba(0,0,0,0.05)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  orderTotal: { fontSize: 20, fontWeight: '800', color: G.primary },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  btn: { flex: 0.48, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  btnText: { color: G.white, fontWeight: '700', fontSize: 14 },
  menuImg: { width: 50, height: 50, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.6)', justifyContent: 'center', alignItems: 'center' },
  menuName: { fontSize: 16, fontWeight: '700', color: G.dark },
  menuCat: { fontSize: 13, color: G.mid, marginTop: 2 },
  menuPrice: { fontSize: 16, fontWeight: '700', color: G.primary },
});
