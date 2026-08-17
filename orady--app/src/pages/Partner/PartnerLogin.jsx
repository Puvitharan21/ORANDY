import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Lock, ArrowRight, ArrowLeft, Briefcase } from 'lucide-react';
import { useUser } from '../../context/UserContext';

const PartnerLogin = () => {
    const { loginAsPartner } = useUser();
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [partnerType, setPartnerType] = useState(location.state?.partnerType || 'Food');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/partners/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, type: partnerType })
            });

            const data = await response.json();

            if (response.ok) {
                loginAsPartner(data.partner);
                // Proceed
                if (partnerType === 'Rider') navigate('/partner/dashboard/rider');
                else if (partnerType === 'Food') navigate('/partner/dashboard/food');
                else if (partnerType === 'Room') navigate('/partner/dashboard/room');
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            console.error(err);
            setError('Connection failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 50%, #000000 100%)',
            padding: '24px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <style>
                {`
                @keyframes floatSlow {
                    0% { transform: translate(0, 0) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0, 0) scale(1); }
                }
                .glass-input {
                    transition: all 0.3s ease;
                }
                .glass-input:focus {
                    background: rgba(255, 255, 255, 0.95) !important;
                    box-shadow: 0 0 0 4px rgba(0, 177, 79, 0.2);
                    border-color: var(--color-primary) !important;
                    transform: translateY(-2px);
                }
                .partner-btn {
                    transition: all 0.3s ease;
                }
                .partner-btn:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 12px 24px rgba(255, 255, 255, 0.2);
                }
                .partner-btn:active {
                    transform: translateY(0);
                }
                .hover-link {
                    transition: color 0.2s ease;
                }
                .hover-link:hover {
                    color: #00e676 !important;
                }
                `}
            </style>

            {/* Ambient Animated Background Elements */}
            <div style={{
                position: 'absolute',
                top: '-10%',
                right: '-10%',
                width: '60vw',
                height: '60vw',
                maxWidth: '600px',
                maxHeight: '600px',
                background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                animation: 'floatSlow 15s ease-in-out infinite'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '-20%',
                left: '-10%',
                width: '70vw',
                height: '70vw',
                maxWidth: '700px',
                maxHeight: '700px',
                background: 'radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(80px)',
                animation: 'floatSlow 20s ease-in-out infinite reverse'
            }} />

            <div style={{
                width: '100%',
                maxWidth: '480px',
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                padding: 'clamp(24px, 5vw, 48px)',
                borderRadius: '32px',
                boxShadow: '0 24px 48px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.3)',
                position: 'relative',
                zIndex: 1
            }}>

                <button
                    onClick={() => navigate('/partner-select')}
                    style={{
                        position: 'absolute',
                        top: '24px',
                        left: '24px',
                        display: 'flex', alignItems: 'center', gap: '6px',
                        border: 'none', background: 'rgba(255,255,255,0.1)',
                        padding: '8px 16px', borderRadius: '100px',
                        cursor: 'pointer', color: 'white', fontWeight: '500', fontSize: 'clamp(12px, 3vw, 14px)',
                        backdropFilter: 'blur(10px)', transition: 'background 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                >
                    <ArrowLeft size={16} /> Back
                </button>

                <div style={{ textAlign: 'center', marginBottom: '40px', marginTop: '24px' }}>
                    <div style={{
                        width: '72px',
                        height: '72px',
                        borderRadius: '24px',
                        background: 'linear-gradient(135deg, #000000 0%, #111111 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px',
                        color: 'white',
                        boxShadow: '0 12px 24px rgba(255, 255, 255, 0.2)'
                    }}>
                        <Briefcase size={36} />
                    </div>
                    <h1 style={{ fontSize: 'clamp(24px, 5vw, 28px)', fontWeight: '800', color: 'white', marginBottom: '8px', letterSpacing: '-0.5px' }}>Partner Portal</h1>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 'clamp(14px, 3vw, 15px)' }}>Access your business dashboard</p>
                </div>

                {error && (
                    <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#FECACA', padding: '14px', borderRadius: '12px', marginBottom: '24px', fontSize: '14px', textAlign: 'center', backdropFilter: 'blur(10px)' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>Account Type</label>
                        <select
                            value={partnerType}
                            onChange={(e) => setPartnerType(e.target.value)}
                            className="glass-input"
                            style={{
                                width: '100%',
                                padding: '16px',
                                borderRadius: '16px',
                                border: '1px solid rgba(255,255,255,0.2)',
                                fontSize: '16px',
                                outline: 'none',
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                color: '#111',
                                cursor: 'pointer',
                                appearance: 'none',
                                backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23111%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'right 16px top 50%',
                                backgroundSize: '12px auto'
                            }}
                        >
                            <option value="Rider">ORADY Rider</option>
                            <option value="Food">ORADY Food</option>
                            <option value="Room">ORADY Rooms</option>
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>Email Address</label>
                        <div style={{ position: 'relative' }}>
                            <User size={20} color="#666" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', zIndex: 10 }} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@business.com"
                                className="glass-input"
                                style={{
                                    width: '100%',
                                    padding: '16px 16px 16px 48px',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    fontSize: '16px',
                                    outline: 'none',
                                    backgroundColor: 'rgba(255,255,255,0.85)',
                                    color: '#111'
                                }}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={20} color="#666" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', zIndex: 10 }} />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="glass-input"
                                style={{
                                    width: '100%',
                                    padding: '16px 16px 16px 48px',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    fontSize: '16px',
                                    outline: 'none',
                                    backgroundColor: 'rgba(255,255,255,0.85)',
                                    color: '#111'
                                }}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="partner-btn"
                        style={{
                            marginTop: '12px',
                            padding: '18px',
                            borderRadius: '16px',
                            background: 'linear-gradient(135deg, #000000 0%, #111111 100%)',
                            color: 'white',
                            fontWeight: '700',
                            fontSize: '16px',
                            border: '1px solid rgba(255,255,255,0.2)',
                            cursor: isLoading ? 'wait' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '12px',
                            opacity: isLoading ? 0.8 : 1
                        }}
                    >
                        {isLoading ? 'Signing In...' : 'Login to Dashboard'} 
                        {!isLoading && <ArrowRight size={20} />}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '32px', paddingTop: '32px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.7)' }}>
                        Don't have a partner account?  
                        <span 
                            onClick={() => navigate('/partner-register', { state: { partnerType } })} 
                            className="hover-link"
                            style={{ color: '#FFFFFF', fontWeight: '700', cursor: 'pointer', marginLeft: '6px' }}
                        >
                            Register Now
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PartnerLogin;

