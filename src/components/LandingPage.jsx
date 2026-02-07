import React from 'react';

export default function LandingPage({ onGetStarted }) {
    return (
        <div className="landing-page fade-in" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between', // Spacing between top content and bottom button
            alignItems: 'center',
            zIndex: 10000,
            color: 'white',
            overflow: 'hidden',
            background: 'black' // Fallback
        }}>
            {/* Background Image Layer */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundImage: 'url("/background.jpg")', // Expecting file in public folder
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 0.6, // Dim it slightly for text readability
                zIndex: -1
            }}></div>

            {/* Gradient Overlay for Readability */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.8) 100%)',
                zIndex: -1
            }}></div>

            {/* Main Content (Logo + Title) */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                zIndex: 1
            }}>
                {/* Logo Area */}
                <div style={{
                    width: '240px',
                    height: '240px',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    filter: 'drop-shadow(0 0 30px rgba(0,0,0,0.8))' // Logo-shape shadow
                }}>
                    <img
                        src="/logo.png"
                        alt="PitchPal Logo"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        onError={(e) => {
                            e.target.style.display = 'none'; // Hide broken image
                            e.target.parentNode.innerHTML = '<div style="font-size: 5rem; width: 150px; height: 150px; background: rgba(255,255,255,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid rgba(255,255,255,0.2);">🦈</div>'; // Fallback
                        }}
                    />
                </div>

                <h1 style={{
                    fontSize: '3.5rem',
                    fontWeight: '800',
                    letterSpacing: '-1px',
                    margin: 0,
                    background: 'linear-gradient(135deg, #fff 0%, #aaa 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textShadow: '0 10px 30px rgba(0,0,0,0.5)'
                }}>
                    PitchPal
                </h1>
                <p style={{
                    fontSize: '1.1rem',
                    color: 'rgba(255,255,255,0.7)',
                    marginTop: '0.5rem',
                    letterSpacing: '1px',
                    textTransform: 'uppercase'
                }}>
                    Your Personal Startup Architect
                </p>
            </div>

            {/* Bottom Button Area */}
            <div style={{
                padding: '2rem',
                width: '100%',
                maxWidth: '500px',
                zIndex: 1,
                marginBottom: '2rem' // Safety margin for mobile home bars
            }}>
                <button
                    onClick={onGetStarted}
                    style={{
                        width: '100%',
                        padding: '20px',
                        background: '#CCFF00', // Matches Login Theme
                        color: 'black',
                        border: 'none',
                        borderRadius: '50px',
                        fontSize: '1.2rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        boxShadow: '0 10px 30px rgba(204, 255, 0, 0.3)',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                    }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 15px 40px rgba(204, 255, 0, 0.5)';
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 10px 30px rgba(204, 255, 0, 0.3)';
                    }}
                >
                    Get Started →
                </button>
            </div>
        </div>
    );
}
