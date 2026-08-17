import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import UserTypeModal from '../common/UserTypeModal';

const ProtectedRoute = ({ children, allowedTypes = [] }) => {
    const { userType } = useUser();
    const location = useLocation();
    const [showModal, setShowModal] = useState(true);

    // If still loading context, don't flash anything
    const { loading } = useUser();
    if (loading) return null;

    // If not logged in redirect to login
    if (!userType) {
        if (!showModal) {
            return <Navigate to="/" replace />;
        }
        return (
            <div style={{ minHeight: '100vh', background: 'var(--color-bg-light)' }}>
                <UserTypeModal 
                    isOpen={showModal} 
                    onClose={() => setShowModal(false)} 
                    redirectAfter={location.pathname} 
                />
            </div>
        );
    }

    // If we have allowedTypes and the user's type isn't allowed
    if (allowedTypes.length > 0 && !allowedTypes.includes(userType)) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;
