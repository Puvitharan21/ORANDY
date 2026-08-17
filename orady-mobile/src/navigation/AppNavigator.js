import React, { useRef } from 'react';
import { View, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Easing } from 'react-native';

import HomeScreen       from '../screens/HomeScreen';
import RidesScreen      from '../screens/RidesScreen';
import FoodScreen       from '../screens/FoodScreen';
import RoomsScreen      from '../screens/RoomsScreen';
import ProfileScreen    from '../screens/ProfileScreen';
import LoginScreen      from '../screens/LoginScreen';
import SignUpScreen     from '../screens/SignUpScreen';
import AboutScreen      from '../screens/AboutScreen';
import HelpCentreScreen from '../screens/HelpCentreScreen';
import RoleSelectionScreen from '../screens/RoleSelectionScreen';
import RestaurantDetailScreen from '../screens/RestaurantDetailScreen';
import FoodCheckoutScreen     from '../screens/FoodCheckoutScreen';
import RoomDetailScreen       from '../screens/RoomDetailScreen';
import RideActiveScreen       from '../screens/RideActiveScreen';
import PartnerDashboardScreen from '../screens/PartnerDashboardScreen';
import PartnerFoodDashboard from '../screens/PartnerFoodDashboard';
import PartnerRoomsDashboard from '../screens/PartnerRoomsDashboard';
import { useAuth } from '../context/AuthContext';
import { G }            from '../theme';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const TAB_ICONS = {
  Home:    'home',
  Food:    'coffee',
  Rides:   'navigation',
  Rooms:   'grid',
  Profile: 'user',
};

/* Animated tab icon with press scale */
const TabBtn = ({ children, onPress, style }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const press = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.82, useNativeDriver: true, speed: 30 }),
      Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 20 }),
    ]).start();
    onPress?.();
  };
  return (
    <TouchableOpacity onPress={press} style={style} activeOpacity={1}>
      <Animated.View style={{ transform: [{ scale }] }}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
};

const LiquidActiveBg = () => {
  const anim = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true })
      ])
    ).start();
  }, []);
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, transform: [{ scale }] }]} />
  );
};

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarShowLabel: true,
      tabBarActiveTintColor:   G.white,
      tabBarInactiveTintColor: 'rgba(255,255,255,0.45)',
      tabBarStyle: {
        position:        'absolute',
        bottom:          24,
        left:            20,
        right:           20,
        height:          68,
        backgroundColor: 'transparent',
        borderRadius:    34,
        borderTopWidth:  0,
        paddingBottom:   10,
        paddingTop:      10,
        elevation:       16,
        shadowColor:     '#000',
        shadowOffset:    { width: 0, height: 10 },
        shadowOpacity:   0.30,
        shadowRadius:    24,
      },
      tabBarLabelStyle: {
        fontSize:     10,
        fontWeight:   '700',
        marginTop:    2,
        letterSpacing: 0.3,
      },
      tabBarBackground: () => (
        <BlurView intensity={70} tint="dark" style={{ flex: 1, borderRadius: 34, overflow: 'hidden', borderWidth: 1, borderColor: G.borderLight }} />
      ),
      tabBarButton: (props) => <TabBtn {...props} />,
      tabBarIcon: ({ focused, color }) => (
        <View style={[s.iconWrap, focused && s.iconWrapActive]}>
          {focused && <LiquidActiveBg />}
          <Feather name={TAB_ICONS[route.name]} size={19} color={color} style={{ zIndex: 1 }} />
        </View>
      ),
    })}
  >
    <Tab.Screen name="Home"    component={HomeScreen}    options={{ tabBarLabel: 'Home' }} />
    <Tab.Screen name="Food"    component={FoodScreen}    options={{ tabBarLabel: 'Food' }} />
    <Tab.Screen name="Rides"   component={RidesScreen}   options={{ tabBarLabel: 'Rides' }} />
    <Tab.Screen name="Rooms"   component={RoomsScreen}   options={{ tabBarLabel: 'Rooms' }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
  </Tab.Navigator>
);

const PARTNER_TAB_ICONS = {
  Dashboard: 'bar-chart-2',
  FoodMenu: 'coffee',
  RoomsMenu: 'grid',
  Profile: 'user',
};

const PartnerTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarShowLabel: true,
      tabBarActiveTintColor:   G.white,
      tabBarInactiveTintColor: 'rgba(255,255,255,0.45)',
      tabBarStyle: {
        position:        'absolute',
        bottom:          24,
        left:            20,
        right:           20,
        height:          68,
        backgroundColor: 'transparent',
        borderRadius:    34,
        borderTopWidth:  0,
        paddingBottom:   10,
        paddingTop:      10,
        elevation:       16,
        shadowColor:     '#000',
        shadowOffset:    { width: 0, height: 10 },
        shadowOpacity:   0.30,
        shadowRadius:    24,
      },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginTop: 2, letterSpacing: 0.3 },
      tabBarBackground: () => (
        <BlurView intensity={70} tint="dark" style={{ flex: 1, borderRadius: 34, overflow: 'hidden', borderWidth: 1, borderColor: G.borderLight }} />
      ),
      tabBarButton: (props) => <TabBtn {...props} />,
      tabBarIcon: ({ focused, color }) => (
        <View style={[s.iconWrap, focused && s.iconWrapActive]}>
          {focused && <LiquidActiveBg />}
          <Feather name={PARTNER_TAB_ICONS[route.name]} size={19} color={color} style={{ zIndex: 1 }} />
        </View>
      ),
    })}
  >
    <Tab.Screen name="Dashboard" component={PartnerDashboardScreen} options={{ tabBarLabel: 'Dashboard' }} />
    <Tab.Screen name="FoodMenu"  component={PartnerFoodDashboard}   options={{ tabBarLabel: 'Menu' }} />
    <Tab.Screen name="RoomsMenu" component={PartnerRoomsDashboard}  options={{ tabBarLabel: 'Rooms' }} />
    <Tab.Screen name="Profile"   component={ProfileScreen}          options={{ tabBarLabel: 'Profile' }} />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { user } = useAuth();
  const isPartner = user && (user.type === 'partner' || user.role === 'partner' || user.partner_type);

  return (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    {isPartner ? (
      <Stack.Screen name="PartnerTabs" component={PartnerTabs} />
    ) : (
      <Stack.Screen name="MainTabs" component={MainTabs} />
    )}
    <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="Login"  component={LoginScreen}  options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="SignUp" component={SignUpScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="About"      component={AboutScreen} />
    <Stack.Screen name="HelpCentre" component={HelpCentreScreen} />
    
    {/* Flow Screens */}
    <Stack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} />
    <Stack.Screen name="FoodCheckout"     component={FoodCheckoutScreen} />
    <Stack.Screen name="RoomDetail"       component={RoomDetailScreen} />
    <Stack.Screen name="RideActive"       component={RideActiveScreen} />
  </Stack.Navigator>
  );
};

const s = StyleSheet.create({
  iconWrap: {
    width:           30,
    height:          30,
    borderRadius:    15,
    justifyContent:  'center',
    alignItems:      'center',
  },
  iconWrapActive: {
    // Liquid pill shape
    width: 40, height: 40, borderRadius: 20,
  },
});

export default AppNavigator;
