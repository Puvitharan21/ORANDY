import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Bike, Utensils, Hotel, User, Briefcase } from 'lucide-react';
import { useUser } from '../../context/UserContext';

const BottomNav = () => {
    const location = useLocation();
    const { userType, partnerData } = useUser();

    // Hide bottom nav on login/auth/admin pages
    const hiddenPaths = ['/login', '/signup', '/partner-login', '/admin'];
    if (hiddenPaths.some(path => location.pathname.startsWith(path))) {
        return null;
    }

    // Dynamic profile/dashboard link depending on user type
    let profilePath = '/profile';
    if (userType === 'partner' && partnerData) {
        if (partnerData.service_type === 'rider') profilePath = '/partner/dashboard/rider';
        else if (partnerData.service_type === 'food') profilePath = '/partner/dashboard/food';
        else if (partnerData.service_type === 'room') profilePath = '/partner/dashboard/room';
        else profilePath = '/partner/profile';
    }

    let navItems = [
        { path: '/', label: 'Home', icon: Home },
        { path: '/student/rides', label: 'Rides', icon: Bike },
        { path: '/food', label: 'Food', icon: Utensils },
        { path: '/rooms', label: 'Rooms', icon: Hotel }
    ];

    if (userType !== 'partner') {
        navItems.push({ path: '/partner-select', label: 'Partner', icon: Briefcase });
    }

    navItems.push({ path: profilePath, label: userType === 'partner' ? 'Dashboard' : 'Profile', icon: User });

    return (
        <nav className="mobile-bottom-nav" style={{
            position: 'fixed',
            bottom: '24px',
            left: '20px',
            right: '20px',
            height: '68px',
            backgroundColor: 'rgba(25, 30, 36, 0.75)', // Dark glass tint
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderRadius: '34px',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            zIndex: 9990,
            padding: '0 10px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
        }}>
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path ||
                    (item.path !== '/' && location.pathname.startsWith(item.path));

                return (
                    <NavLink
                        key={item.label}
                        to={item.path}
                        style={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '100%',
                            textDecoration: 'none',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            transform: isActive ? 'scale(1.1)' : 'scale(1)'
                        }}
                    >
                        <div style={{
                            position: 'relative',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {/* Active liquid indicator behind icon */}
                            {isActive && (
                                <div style={{
                                    position: 'absolute',
                                    width: '40px',
                                    height: '40px',
                                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                                    borderRadius: '20px',
                                    zIndex: 0
                                }} />
                            )}
                            <Icon 
                                size={22} 
                                strokeWidth={isActive ? 2.5 : 2} 
                                color={isActive ? '#FFFFFF' : 'rgba(255,255,255,0.45)'} 
                                style={{ zIndex: 1, marginBottom: '2px' }} 
                            />
                            <span style={{
                                color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
                                fontSize: '10px',
                                fontWeight: '700',
                                letterSpacing: '0.3px',
                                zIndex: 1
                            }}>
                                {item.label}
                            </span>
                        </div>
                    </NavLink>
                );
            })}
        </nav>
    );
};

export default BottomNav;
