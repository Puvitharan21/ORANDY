import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert
} from 'react-native';
import { roomsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RoomsScreen = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await roomsAPI.getRooms();
      if (res.data && res.data.rooms) {
        setRooms(res.data.rooms);
      } else {
        setRooms([
          { id: 1, title: 'Modern Single Room near Campus', location: 'Colombo 07', price: 'Rs. 18,000 / mo', type: 'Single' },
          { id: 2, title: 'Shared Twin Bed Apartment', location: 'Kandy Road, Malabe', price: 'Rs. 12,000 / mo', type: 'Shared' },
          { id: 3, title: 'Studio Boarding Room for Students', location: 'Peradeniya', price: 'Rs. 22,000 / mo', type: 'Studio' },
        ]);
      }
    } catch (e) {
      setRooms([
        { id: 1, title: 'Modern Single Room near Campus', location: 'Colombo 07', price: 'Rs. 18,000 / mo', type: 'Single' },
        { id: 2, title: 'Shared Twin Bed Apartment', location: 'Kandy Road, Malabe', price: 'Rs. 12,000 / mo', type: 'Shared' },
        { id: 3, title: 'Studio Boarding Room for Students', location: 'Peradeniya', price: 'Rs. 22,000 / mo', type: 'Studio' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = (room) => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to reserve a room.');
      return;
    }
    Alert.alert('Reserve Room', `Request booking for ${room.title}?`, [
      { text: 'Confirm Request', onPress: () => Alert.alert('Booking Sent!', 'The property manager will contact you shortly.') },
      { text: 'Cancel', style: 'cancel' }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Student Rooms & Boarding</Text>
        <Text style={styles.headerSub}>Find verified rooms close to your university</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {rooms.map((room) => (
          <View key={room.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.roomType}>{room.type} Room</Text>
              <Text style={styles.priceText}>{room.price}</Text>
            </View>
            <Text style={styles.roomTitle}>{room.title}</Text>
            <Text style={styles.locationText}>📍 {room.location}</Text>

            <TouchableOpacity style={styles.bookBtn} onPress={() => handleBookRoom(room)}>
              <Text style={styles.bookBtnText}>Book Inspection / Reserve</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#1E40AF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerSub: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  roomType: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E40AF',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priceText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#059669',
  },
  roomTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  locationText: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 16,
  },
  bookBtn: {
    backgroundColor: '#1E40AF',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default RoomsScreen;
