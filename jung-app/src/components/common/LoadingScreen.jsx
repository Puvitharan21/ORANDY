import React from 'react';
import { motion } from 'framer-motion';
import logo2 from '../../assets/logo 2.png';

const LoadingScreen = ({ message }) => {
    return (
        <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100dvh',
                minHeight: '100vh',
                background: 'radial-gradient(circle at center, #ffffff 0%, #f8fafc 100%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 99999,
                overflow: 'hidden',
                boxSizing: 'border-box',
                padding: '20px'
            }}
        >
            {/* Ambient Soft Glow Background */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.35, 0.55, 0.35],
                }}
                transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                style={{
                    position: 'absolute',
                    width: '320px',
                    height: '320px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(59, 130, 246, 0.18) 0%, rgba(16, 185, 129, 0.1) 50%, rgba(255, 255, 255, 0) 75%)',
                    filter: 'blur(35px)',
                    pointerEvents: 'none',
                }}
            />

            {/* Logo Container with Centered Elevation & Pulse */}
            <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{
                    scale: [0.95, 1.03, 0.95],
                    opacity: 1,
                    y: [0, -6, 0]
                }}
                transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: "easeInOut"
                }}
                style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 2,
                    filter: 'drop-shadow(0 16px 32px rgba(0, 0, 0, 0.09))'
                }}
            >
                <img
                    src={logo2}
                    alt="JUNG"
                    style={{
                        width: 'min(220px, 50vw)',
                        height: 'auto',
                        maxHeight: '180px',
                        objectFit: 'contain',
                        display: 'block'
                    }}
                />
            </motion.div>

            {/* Premium Animated Loading Bar */}
            <div style={{
                marginTop: '32px',
                height: '4px',
                width: '140px',
                maxWidth: '80%',
                backgroundColor: '#e2e8f0',
                borderRadius: '10px',
                overflow: 'hidden',
                position: 'relative',
                zIndex: 2
            }}>
                <motion.div
                    animate={{
                        x: ['-100%', '100%']
                    }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    style={{
                        width: '50%',
                        height: '100%',
                        background: 'linear-gradient(90deg, #3b82f6 0%, #10b981 50%, #f59e0b 100%)',
                        borderRadius: '10px',
                        boxShadow: '0 0 10px rgba(59, 130, 246, 0.5)'
                    }}
                />
            </div>

            {/* Message / Status Text */}
            <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                style={{
                    marginTop: '16px',
                    fontWeight: '600',
                    color: '#475569',
                    fontSize: '15px',
                    letterSpacing: '0.5px',
                    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    textAlign: 'center',
                    zIndex: 2
                }}
            >
                {message || 'Loading ORADY...'}
            </motion.p>
        </motion.div>
    );
};

export default LoadingScreen;
