import React from 'react';
import HeroSection from '../components/home/HeroSection';
import ServicesGrid from '../components/home/ServicesGrid';

const Home = () => {
    return (
        <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.65)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.7)' }}>
            <HeroSection />
            <ServicesGrid />

            {/* Partner Section */}
            <div className="container" style={{ marginTop: '24px', marginBottom: '48px' }}>
                <div className="glass-card" style={{
                    padding: '32px',
                    color: 'var(--color-text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '24px'
                }}>
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Partner with ORADY</h2>
                        <p style={{ opacity: 0.9 }}>Earn money by driving, delivering, or hosting.</p>
                    </div>
                    <a
                        href="/partner-select"
                        style={{
                            backgroundColor: '#000000',
                            color: 'white',
                            padding: '16px 32px',
                            borderRadius: '16px',
                            fontWeight: 'bold',
                            textDecoration: 'none',
                            display: 'inline-block',
                            boxShadow: 'var(--shadow-sm)'
                        }}
                    >
                        Get Started
                    </a>
                </div>
            </div>


            {/* Additional content section for "Why ORADY" or Promotions could go here */}
            <section className="container" style={{ padding: '64px 24px', textAlign: 'center' }}>
                <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '16px' }}>
                    Why ORADY?
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '48px', marginTop: '48px' }}>
                    <div>
                        <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '12px' }}>Safe & Secure</h3>
                        <p style={{ color: 'var(--color-text-secondary)' }}>Every order and trip is tracked for your safety.</p>
                    </div>
                    <div>
                        <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '12px' }}>Diverse Options</h3>
                        <p style={{ color: 'var(--color-text-secondary)' }}>From local street food to 5-star dining.</p>
                    </div>
                    <div>
                        <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '12px' }}>24/7 Support</h3>
                        <p style={{ color: 'var(--color-text-secondary)' }}>We are here for you, anytime, anywhere.</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
