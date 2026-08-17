import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, Utensils, Bed } from 'lucide-react';
import logo2 from '../../assets/logo 2.png';

const LoadingScreen = ({ message }) => {
    const [progress, setProgress] = useState(0);

    // Simulate 5-second progress loading
    useEffect(() => {
        const duration = 5000;
        const intervalTime = 50;
        const steps = duration / intervalTime;
        let currentStep = 0;

        const interval = setInterval(() => {
            currentStep++;
            setProgress((currentStep / steps) * 100);
            if (currentStep >= steps) clearInterval(interval);
        }, intervalTime);

        return () => clearInterval(interval);
    }, []);

    // Service icons animation sequence
    const serviceIcons = [
        { icon: <Car size={32} />, label: "Rides", delay: 0.5 },
        { icon: <Utensils size={32} />, label: "Food", delay: 2.0 },
        { icon: <Bed size={32} />, label: "Rooms", delay: 3.5 }
    ];

    return (
        <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100dvh',
                minHeight: '100vh',
                backgroundColor: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 99999,
                overflow: 'hidden',
                boxSizing: 'border-box'
            }}
        >
            {/* Ambient Background Glow */}
            <motion.div
                animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.1, 0.3, 0.1],
                }}
                transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                style={{
                    position: 'absolute',
                    width: '600px',
                    height: '600px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0, 0, 0, 0.08) 0%, rgba(0, 0, 0, 0) 70%)',
                    filter: 'blur(40px)',
                    pointerEvents: 'none',
                }}
            />

            {/* Central Innovative Container */}
            <div style={{ position: 'relative', width: '300px', height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '40px' }}>
                
                {/* 5-Second Spinning Outer Ring */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                        repeat: Infinity,
                        duration: 5,
                        ease: "linear"
                    }}
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        border: '2px dashed rgba(0,0,0,0.15)',
                    }}
                />

                {/* Pulsing Logo - Made much larger */}
                <motion.img
                    src={logo2}
                    alt="ORADY Logo"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: [0.95, 1.05, 0.95], opacity: 1 }}
                    transition={{
                        scale: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
                        opacity: { duration: 0.5 }
                    }}
                    style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        zIndex: 10,
                        filter: 'drop-shadow(0 10px 25px rgba(0, 0, 0, 0.15))'
                    }}
                />

                {/* Orbiting Service Icons */}
                {serviceIcons.map((service, index) => (
                    <motion.div
                        key={service.label}
                        initial={{ opacity: 0, scale: 0, y: 50 }}
                        animate={{ 
                            opacity: [0, 1, 1, 0], 
                            scale: [0.5, 1, 1, 0.8],
                            y: [50, 0, -20, -40]
                        }}
                        transition={{ 
                            duration: 2.5, 
                            delay: service.delay,
                            times: [0, 0.2, 0.8, 1],
                            ease: "easeInOut"
                        }}
                        style={{
                            position: 'absolute',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '8px',
                            background: 'rgba(255,255,255,0.9)',
                            padding: '12px',
                            borderRadius: '20px',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                            zIndex: 20
                        }}
                    >
                        {service.icon}
                        <span style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase' }}>
                            {service.label}
                        </span>
                    </motion.div>
                ))}
            </div>

            {/* 5-Second Progress Bar */}
            <div style={{ width: '280px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', zIndex: 10 }}>
                <div style={{ width: '100%', height: '4px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <motion.div 
                        style={{ width: `${progress}%`, height: '100%', background: '#000000', borderRadius: '4px' }}
                        transition={{ duration: 0.1 }}
                    />
                </div>
                
                {/* Dynamic Message / Status Text */}
                <motion.p
                    key={Math.floor(progress / 34)} // Change text slightly based on progress
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    style={{
                        margin: 0,
                        fontWeight: '700',
                        color: '#000000',
                        fontSize: '14px',
                        letterSpacing: '2px',
                        textTransform: 'uppercase',
                        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        textAlign: 'center'
                    }}
                >
                    {progress < 33 ? 'Preparing Services...' : progress < 66 ? 'Connecting Partners...' : 'Ready to Launch'}
                </motion.p>
            </div>
        </motion.div>
    );
};

export default LoadingScreen;
