import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Utensils, Car, House, ArrowRight, UserCircle } from 'lucide-react';

const PartnerSelect = () => {
    const navigate = useNavigate();

    const handleSelect = (type) => {
        navigate('/partner-login', { state: { partnerType: type } });
    };

    return (
        <div style={{
            minHeight: '100vh',
            padding: 'clamp(40px, 8vw, 80px) clamp(16px, 4vw, 24px)',
            background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <style>
                {`
                .partner-card {
                    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
                }
                .partner-card:hover {
                    transform: translateY(-12px);
                    box-shadow: 0 20px 40px rgba(0,0,0,0.08);
                }
                .partner-card:hover .icon-box {
                    transform: scale(1.1);
                }
                .icon-box {
                    transition: transform 0.3s ease;
                }
                .login-btn {
                    transition: all 0.2s;
                }
                .login-btn:hover {
                    background: var(--color-primary) !important;
                    color: white !important;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                }
                `}
            </style>

            {/* Background Accents - Monochome */}
            <div style={{ position: 'absolute', top: '-15%', left: '-5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(0, 0, 0, 0.03) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(40px)', zIndex: 0 }} />
            <div style={{ position: 'absolute', bottom: '-15%', right: '-5%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(0, 0, 0, 0.03) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(60px)', zIndex: 0 }} />

            <div style={{ width: '100%', maxWidth: '1100px', display: 'flex', justifyContent: 'flex-end', marginBottom: '24px', position: 'relative', zIndex: 1 }}>
                <button
                    onClick={() => navigate('/partner-login')}
                    className="login-btn"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px 28px',
                        borderRadius: '100px',
                        border: '1px solid var(--color-primary)',
                        backgroundColor: 'white',
                        color: 'var(--color-primary)',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '15px'
                    }}
                >
                    <UserCircle size={18} /> Partner Login
                </button>
            </div>

            <div style={{ textAlign: 'center', marginBottom: '64px', position: 'relative', zIndex: 1 }}>
                <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: '800', color: '#111', marginBottom: '16px', letterSpacing: '-1px' }}>
                    Grow with ORADY
                </h1>
                <p style={{ color: '#555', fontSize: '18px', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
                    Join thousands of partners earning daily. Choose your path and start your journey today.
                </p>
            </div>


            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', /* Perfect width alignment for mobile & desktop */
                gap: 'clamp(24px, 4vw, 32px)',
                width: '100%',
                maxWidth: '1100px',
                position: 'relative',
                zIndex: 1,
                alignItems: 'stretch' /* Ensures cards equal height */
            }}>
                <PartnerCard
                    icon={<Car size={44} color="#000000" />}
                    title="ORADY Rider"
                    desc="Drive your vehicle, be your own boss, and earn on your schedule."
                    color="white"
                    accentColor="#000000"
                    onClick={() => handleSelect('Rider')}
                />
                <PartnerCard
                    icon={<Utensils size={44} color="#000000" />}
                    title="ORADY Food"
                    desc="List your restaurant and reach thousands of hungry customers."
                    color="white"
                    accentColor="#000000"
                    onClick={() => handleSelect('Food')}
                />
                <PartnerCard
                    icon={<House size={44} color="#000000" />}
                    title="ORADY Rooms"
                    desc="Rent out your boarding place, hostel, or apartment easily."
                    color="white"
                    accentColor="#000000"
                    onClick={() => handleSelect('Room')}
                />
            </div>
        </div>
    );
};

const PartnerCard = ({ icon, title, desc, color, accentColor, onClick }) => (
    <button
        onClick={onClick}
        className="partner-card"
        style={{
            padding: 'clamp(32px, 5vw, 48px) clamp(24px, 4vw, 32px)',
            borderRadius: '32px',
            background: color,
            border: '1px solid #E5E7EB', /* Adds a crisp border for the white theme */
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '24px',
            cursor: 'pointer',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden'
        }}
    >
        <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, height: '4px',
            backgroundColor: accentColor,
            opacity: 0.5
        }} />

        <div className="icon-box" style={{
            width: '96px',
            height: '96px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(0,0,0,0.06)'
        }}>
            {icon}
        </div>
        <div>
            <h3 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '12px', color: '#111' }}>{title}</h3>
            <p style={{ fontSize: '16px', color: '#444', lineHeight: '1.6' }}>{desc}</p>
        </div>
        
        <div style={{
            marginTop: 'auto',
            paddingTop: '24px',
            color: accentColor,
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        }}>
            Get Started <ArrowRight size={18} />
        </div>
    </button>
);

export default PartnerSelect;
