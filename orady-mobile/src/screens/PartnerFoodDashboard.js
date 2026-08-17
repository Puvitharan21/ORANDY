import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, StatusBar, ScrollView, Animated } from 'react-native';
import { Feather } from '@expo/vector-icons';
import GlassBg from '../components/GlassBg';
import { BlurView } from 'expo-blur';
import { useAuth } from '../context/AuthContext';
import { partnerAPI } from '../services/api';
import { G } from '../theme';

export default function PartnerFoodDashboard({ navigation }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState(null);
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'menu'

  useEffect(() => {
    if (user?.id) fetchDashboard();
  }, [user]);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [resData, ordersData] = await partnerAPI.getFoodDashboard(user.id);
      if (resData.data) {
        setRestaurant(resData.data);
        setMenu(resData.data.menu_items || []);
      }
      if (ordersData.data) {
        setOrders(ordersData.data);
      }
    } catch (e) {
      console.log('Error fetching partner dashboard', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrder = async (orderId, status) => {
    try {
      await partnerAPI.updateOrderStatus(orderId, status);
      fetchDashboard(); // Refresh
    } catch (e) {
      alert('Failed to update order');
    }
  };

  return (
    <GlassBg>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        
        <View style={s.header}>
          <Text style={s.title}>{restaurant?.name || 'Menu Management'}</Text>
          <Text style={s.subtitle}>Manage your food menu and orders</Text>
        </View>

        <View style={s.tabs}>
          <TouchableOpacity style={[s.tab, activeTab === 'orders' && s.activeTab]} onPress={() => setActiveTab('orders')}>
            <Text style={[s.tabText, activeTab === 'orders' && s.activeTabText]}>Active Orders ({orders.filter(o => o.status === 'pending' || o.status === 'preparing').length})</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.tab, activeTab === 'menu' && s.activeTab]} onPress={() => setActiveTab('menu')}>
            <Text style={[s.tabText, activeTab === 'menu' && s.activeTabText]}>My Menu ({menu.length})</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
          {loading ? (
            <View style={s.center}>
              <Feather name="loader" size={24} color={G.mid} />
              <Text style={{ marginTop: 10, color: G.mid }}>Loading dashboard...</Text>
            </View>
          ) : activeTab === 'orders' ? (
            orders.length === 0 ? (
              <View style={s.center}>
                <Feather name="inbox" size={40} color={G.light} />
                <Text style={{ marginTop: 15, color: G.mid }}>No active orders.</Text>
              </View>
            ) : (
              orders.map(order => (
                <BlurView intensity={70} tint="light" style={s.card} key={order.id}>
                  <View style={s.orderHeader}>
                    <Text style={s.orderId}>Order #{order.id}</Text>
                    <View style={s.statusBadge}>
                      <Text style={s.statusText}>{order.status}</Text>
                    </View>
                  </View>
                  <Text style={s.orderTotal}>Rs. {order.total_amount}</Text>
                  
                  {order.status === 'pending' && (
                    <View style={s.actionRow}>
                      <TouchableOpacity style={[s.btn, { backgroundColor: '#FF3B30' }]} onPress={() => handleUpdateOrder(order.id, 'cancelled')}>
                        <Text style={s.btnText}>Reject</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[s.btn, { backgroundColor: '#34C759' }]} onPress={() => handleUpdateOrder(order.id, 'preparing')}>
                        <Text style={s.btnText}>Accept & Prepare</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  {order.status === 'preparing' && (
                    <TouchableOpacity style={[s.btn, { backgroundColor: '#007AFF', marginTop: 15 }]} onPress={() => handleUpdateOrder(order.id, 'ready')}>
                      <Text style={s.btnText}>Mark as Ready</Text>
                    </TouchableOpacity>
                  )}
                </BlurView>
              ))
            )
          ) : (
            menu.length === 0 ? (
              <View style={s.center}>
                <Feather name="coffee" size={40} color={G.light} />
                <Text style={{ marginTop: 15, color: G.mid }}>No menu items found.</Text>
              </View>
            ) : (
              menu.map(item => (
                <BlurView intensity={70} tint="light" style={[s.card, { flexDirection: 'row', alignItems: 'center' }]} key={item.id}>
                  <View style={s.menuImg}>
                    <Feather name="image" size={24} color={G.light} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={s.menuName}>{item.name}</Text>
                    <Text style={s.menuCat}>{item.category}</Text>
                  </View>
                  <Text style={s.menuPrice}>Rs. {item.price}</Text>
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
