import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import logo1RemoveBg from '../../assets/WhatsApp_Image_2026-08-09_at_02.38.12-removebg-preview.png';
import video1 from '../../assets/ennaku_ipadi_online_oder_pottu_gwr_video_mvp.mp4';
import video2 from '../../assets/ennaku_ithuku_hotal_book_panur_gwr_video_mvp.mp4';
import video3 from '../../assets/ennaku_ithuku_pickup_drop_panu_gwr_video_mvp.mp4';

const HeroSection = ({
    title = "ORADY.\nThe Everyday\nEverything App.",
    subtitle = "From food delivery to payment solutions, we're here to make your life easier across Sri Lanka.",
}) => {
    const [query, setQuery] = useState('');
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();
    const videoRefs = useRef([]);

    const videos = [video1, video2, video3];

    useEffect(() => {
        videoRefs.current.forEach((vid, index) => {
            if (vid) {
                if (index === currentSlide) {
                    vid.currentTime = 0;
                    vid.play().catch(e => console.log("Auto-play prevented", e));
                } else {
                    vid.pause();
                }
            }
        });
    }, [currentSlide]);

    const handleVideoEnded = () => {
        setCurrentSlide((prev) => (prev + 1) % videos.length);
    };

    const handleSearch = (e) => {
        if (e.key && e.key !== 'Enter') return;
        if (!query.trim()) return;

        // Redirect to food search as a default powerful search behavior
        navigate(`/food?search=${encodeURIComponent(query)}`);
    };

    return (
        <section style={{
            position: 'relative',
            width: '100%',
            minHeight: '640px',
            backgroundColor: '#000000', // Dark fallback
            display: 'flex',
            alignItems: 'center',
            paddingTop: '80px',
            boxSizing: 'border-box',
            overflow: 'hidden'
        }}>
            {/* Background Video Slideshow */}
            {videos.map((videoSrc, index) => (
                <video
                    key={index}
                    ref={el => videoRefs.current[index] = el}
                    src={videoSrc}
                    muted
                    playsInline
                    onEnded={handleVideoEnded}
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: currentSlide === index ? 1 : 0,
                        transition: 'opacity 1.5s ease-in-out',
                        zIndex: 0
                    }}
                />
            ))}

            {/* Overlay Gradient & Filter (Glass Effect) */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.2) 50%, rgba(0, 0, 0, 0.6) 100%)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                zIndex: 0
            }}></div>

            <div className="container" style={{ position: 'relative', zIndex: 1, color: 'white', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '48px' }}>
                <div style={{ maxWidth: '600px', flex: '1 1 500px' }}>
                    <h1 style={{
                        fontSize: 'clamp(48px, 5vw, 72px)',
                        fontWeight: '700',
                        lineHeight: '1.1',
                        marginBottom: '24px',
                        whiteSpace: 'pre-line' // Allow \n to work
                    }}>
                        {title}
                    </h1>
                    <p style={{ fontSize: '18px', opacity: 0.9, marginBottom: '32px', maxWidth: '480px' }}>
                        {subtitle}
                    </p>

                    <div style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.65)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.7)',
                        padding: '8px',
                        borderRadius: '8px',
                        display: 'flex',
                        maxWidth: '400px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
                    }}>
                        <input
                            type="text"
                            placeholder="What can we help you with today?"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={handleSearch}
                            style={{
                                flex: 1,
                                border: 'none',
                                padding: '12px 16px',
                                fontSize: '16px',
                                outline: 'none',
                                color: '#333'
                            }}
                        />
                        <button
                            onClick={handleSearch}
                            style={{
                                backgroundColor: 'var(--color-primary)',
                                color: 'white',
                                padding: '12px 24px',
                                borderRadius: '6px',
                                fontWeight: '600',
                                border: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            Search
                        </button>
                    </div>
                </div>

                <div style={{ flex: '1 1 300px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <img
                        src={logo1RemoveBg}
                        alt="Hero Logo"
                        style={{
                            maxWidth: '100%',
                            height: 'auto',
                            maxHeight: '380px',
                            objectFit: 'contain',
                            filter: 'drop-shadow(0 20px 40px rgba(0, 0, 0, 0.45))'
                        }}
                    />
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
