import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert
} from 'react-native';
import { ridesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RidesScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('car');
  const [loading, setLoading] = useState(false);

  const vehicles = [
    { id: 'bike', name: 'Bike', price: 'Rs. 250', icon: '🏍️' },
    { id: 'tuktuk', name: 'TukTuk', price: 'Rs. 450', icon: '🛺' },
    { id: 'car', name: 'Car', price: 'Rs. 850', icon: '🚗' },
    { id: 'van', name: 'Van', price: 'Rs. 1,400', icon: '🚐' },
  ];

  const handleBookRide = async () => {
    if (!pickup.trim() || !destination.trim()) {
      Alert.alert('Missing Details', 'Please enter pickup and destination locations.');
      return;
    }
    if (!user) {
      Alert.alert('Login Required', 'Please login to request a ride.', [
        { text: 'Login', onPress: () => navigation.navigate('Login') },
        { text: 'Cancel', style: 'cancel' }
      ]);
      return;
    }

    setLoading(true);
    try {
      await ridesAPI.createRequest({
        student_id: user.id,
        pickup_address: pickup,
        pickup_lat: 6.9271,
        pickup_lng: 79.8612,
        destination_address: destination,
        destination_lat: 6.9000,
        destination_lng: 79.8500,
        vehicle_type: selectedVehicle,
        fare_amount: selectedVehicle === 'bike' ? 250 : selectedVehicle === 'tuktuk' ? 450 : selectedVehicle === 'car' ? 850 : 1400
      });
      Alert.alert('Ride Requested!', 'Looking for drivers near you...', [
        { text: 'OK', onPress: () => { setPickup(''); setDestination(''); } }
      ]);
    } catch (e) {
      Alert.alert('Ride Request Failed', e.response?.data?.message || e.message || 'Error booking ride');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Rides & Mobility</Text>
          <Text style={styles.headerSub}>Fast, safe & affordable rides across Sri Lanka</Text>
        </View>

        {/* Pickup & Destination Box */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Where to?</Text>
          
          <View style={styles.inputRow}>
            <Text style={styles.inputDotGreen}>🟢</Text>
            <TextInput
              placeholder="Enter pickup location"
              placeholderTextColor="#94a3b8"
              value={pickup}
              onChangeText={setPickup}
              style={styles.textInput}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.inputRow}>
            <Text style={styles.inputDotRed}>🔴</Text>
            <TextInput
              placeholder="Enter destination"
              placeholderTextColor="#94a3b8"
              value={destination}
              onChangeText={setDestination}
              style={styles.textInput}
            />
          </View>
        </View>

        {/* Vehicle Selection */}
        <Text style={styles.sectionTitle}>Select Vehicle</Text>
        <View style={styles.vehicleGrid}>
          {vehicles.map((v) => {
            const isSelected = selectedVehicle === v.id;
            return (
              <TouchableOpacity
                key={v.id}
                style={[styles.vehicleCard, isSelected && styles.vehicleCardSelected]}
                onPress={() => setSelectedVehicle(v.id)}
              >
                <Text style={styles.vehicleIcon}>{v.icon}</Text>
                <Text style={[styles.vehicleName, isSelected && styles.vehicleNameSelected]}>{v.name}</Text>
                <Text style={[styles.vehiclePrice, isSelected && styles.vehiclePriceSelected]}>{v.price}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Book Ride Button */}
        <TouchableOpacity
          style={[styles.bookBtn, loading && styles.bookBtnDisabled]}
          onPress={handleBookRide}
          disabled={loading}
        >
          <Text style={styles.bookBtnText}>{loading ? 'Booking Ride...' : 'Request Ride Now'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#002E27',
  },
  headerSub: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  inputDotGreen: {
    fontSize: 12,
    marginRight: 12,
  },
  inputDotRed: {
    fontSize: 12,
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: '#1E293B',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 10,
    marginLeft: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 14,
  },
  vehicleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  vehicleCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  vehicleCardSelected: {
    borderColor: '#002E27',
    backgroundColor: '#F0FDF4',
  },
  vehicleIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  vehicleName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
  },
  vehicleNameSelected: {
    color: '#002E27',
  },
  vehiclePrice: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  vehiclePriceSelected: {
    color: '#00B14F',
    fontWeight: '700',
  },
  bookBtn: {
    backgroundColor: '#002E27',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#002E27',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  bookBtnDisabled: {
    opacity: 0.7,
  },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default RidesScreen;
