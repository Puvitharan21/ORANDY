import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Briefcase, X, User } from 'lucide-react';
import { useUser } from '../../context/UserContext';

const UserTypeModal = ({ isOpen, onClose, redirectAfter }) => {
    const navigate = useNavigate();

    if (!isOpen) return null;

    const handleSelect = (type, path) => {
        // Navigate to login, passing the final destination
        navigate('/login', { state: { type, redirectAfter: path } });
        onClose();
    };

    const handleSelectStudent = () => handleSelect('student', redirectAfter || '/student/university');
    const handleSelectWorker = () => handleSelect('worker', redirectAfter || '/worker/location');

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            backdropFilter: 'blur(4px)'
        }}>
            <div className="glass-panel animate-scale-in" style={{
                borderRadius: '24px',
                padding: '32px 24px',
                width: '100%',
                maxWidth: '400px',
                position: 'relative'
            }}>

                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '8px'
                    }}
                >
                    <X size={24} color="#666" />
                </button>

                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <User size={32} color="var(--color-primary)" />
                    </div>
                </div>

                <p style={{ textAlign: 'center', color: '#666', marginBottom: '24px', fontSize: '14px' }}>
                    Select your profile to continue.
                </p>

                <button
                    onClick={handleSelectStudent}
                    style={{
                        width: '100%',
                        padding: '20px',
                        borderRadius: '20px',
                        backgroundColor: 'rgba(255, 255, 255, 0.4)',
                        boxShadow: 'var(--shadow-sm)',
                        marginBottom: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'all 0.2s',
                        border: '1px solid rgba(255,255,255,0.5)',
                        cursor: 'pointer',
                        textAlign: 'left'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.8)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.4)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                    <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
                        <GraduationCap size={24} color="#000000" />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '2px' }}>I am a Student</h3>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Find rooms & food around campus</p>
                    </div>
                </button>

                <button
                    onClick={handleSelectWorker}
                    style={{
                        width: '100%',
                        padding: '20px',
                        borderRadius: '20px',
                        backgroundColor: 'rgba(255, 255, 255, 0.4)',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'all 0.2s',
                        border: '1px solid rgba(255,255,255,0.5)',
                        cursor: 'pointer',
                        textAlign: 'left'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.8)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.4)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                    <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
                        <Briefcase size={24} color="#000000" />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '2px' }}>I am a Worker</h3>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Find rooms & food around campus</p>
                    </div>
                </button>

                <div style={{ textAlign: 'center', marginTop: '24px', borderTop: '1px solid #eee', paddingTop: '16px' }}>
                    <button
                        onClick={() => navigate('/partner-select')}
                        style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: '600', fontSize: '14px', cursor: 'pointer' }}
                    >
                        Want to grow with us? Become a Partner
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserTypeModal;
