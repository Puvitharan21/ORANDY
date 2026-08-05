import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Bike, Utensils, Hotel, User } from 'lucide-react';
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

    const navItems = [
        { path: '/', label: 'Home', icon: Home },
        { path: '/student/rides', label: 'Rides', icon: Bike },
        { path: '/food', label: 'Food', icon: Utensils },
        { path: '/rooms', label: 'Rooms', icon: Hotel },
        { path: profilePath, label: userType === 'partner' ? 'Dashboard' : 'Profile', icon: User }
    ];

    return (
        <nav className="mobile-bottom-nav" style={{
            position: 'fixed',
            bottom: '12px',
            left: '12px',
            right: '12px',
            backgroundColor: 'transparent',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            zIndex: 9990,
            paddingBottom: 'env(safe-area-inset-bottom)',
            pointerEvents: 'none'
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
                            pointerEvents: 'auto',
                            flex: 1,
                            maxWidth: '75px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '3px',
                            textDecoration: 'none',
                            color: isActive ? '#FFFFFF' : '#475569',
                            fontSize: '11px',
                            fontWeight: isActive ? '700' : '600',
                            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                            padding: '10px 4px',
                            borderRadius: '16px',
                            backgroundColor: isActive ? '#002E27' : 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(16px)',
                            WebkitBackdropFilter: 'blur(16px)',
                            border: isActive ? '1px solid #002E27' : '1px solid rgba(226, 232, 240, 0.9)',
                            boxShadow: isActive
                                ? '0 8px 20px -4px rgba(0, 46, 39, 0.4), 0 4px 6px -2px rgba(0, 46, 39, 0.2)'
                                : '0 4px 14px rgba(0, 0, 0, 0.08)',
                            transform: isActive ? 'translateY(-3px) scale(1.03)' : 'translateY(0) scale(1)'
                        }}
                    >
                        <Icon size={20} strokeWidth={isActive ? 2.5 : 2} color={isActive ? '#FFFFFF' : '#64748B'} />
                        <span>{item.label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );
};

export default BottomNav;
