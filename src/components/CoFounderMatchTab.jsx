import React, { useState, useEffect } from 'react';
import { generateCoFounderMatches } from '../services/ai';

function CoFounderMatchTab({ interviewData }) {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMatches = async () => {
        if (!interviewData?.idea) return;
        setLoading(true);
        try {
            const data = await generateCoFounderMatches(interviewData.idea, interviewData.location);
            if (Array.isArray(data)) {
                setMatches(data);
            } else {
                console.warn("AI returned non-array data:", data);
                setMatches([]); // Fallback
            }
        } catch (error) {
            console.error(error);
            setMatches([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (interviewData) {
            fetchMatches();
        }
    }, [interviewData]);

    const handleConnect = (name) => {
        alert(`Request sent to ${name}! They will likely ignore it, just like on LinkedIn. 😉`);
    };

    if (loading) return (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="animate-spin" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>⚡</div>
            <h3>Scouting the ecosystem...</h3>
            <p>Finding the Wozniak to your Jobs.</p>
        </div>
    );

    return (
        <div className="cofounder-match fade-in">
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>⚡ Founder Match Making</h2>
                    <p style={{ opacity: 0.6 }}>AI-curated potential co-founders based on your idea.</p>
                </div>
                <button className="secondary-btn" onClick={fetchMatches}>🔄 Shuffle Matches</button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {matches.map((profile, index) => (
                    <div key={index} className="glass-card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{
                            height: '80px',
                            background: `linear-gradient(135deg, ${['#007aff', '#34c759', '#ff9500', '#5856d6'][index % 4]}, #eee)`
                        }}></div>

                        <div style={{ padding: '1.5rem', marginTop: '-40px' }}>
                            <div style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '50%',
                                background: '#fff',
                                border: '4px solid #fff',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2rem',
                                marginBottom: '1rem'
                            }}>
                                {['👨‍💻', '👩‍💼', '👨‍🎨', '👩‍🚀'][index % 4]}
                            </div>

                            <h3 style={{ margin: '0 0 0.2rem 0' }}>{profile.name}</h3>
                            <p style={{ color: '#007aff', fontWeight: '500', margin: 0, fontSize: '0.9rem' }}>{profile.role}</p>

                            <p style={{ opacity: 0.7, fontSize: '0.9rem', lineHeight: '1.5', margin: '1rem 0' }}>
                                {profile.bio}
                            </p>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                {profile.skills?.map((skill, i) => (
                                    <span key={i} style={{
                                        background: 'rgba(0,0,0,0.05)',
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        fontSize: '0.8rem'
                                    }}>
                                        {skill}
                                    </span>
                                ))}
                            </div>

                            <div style={{ borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1rem', marginTop: 'auto' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem', opacity: 0.6, marginBottom: '0.5rem' }}>
                                    <span>📍 {profile.location}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem', opacity: 0.6, marginBottom: '1rem' }}>
                                    <span>📧 {profile.email}</span>
                                </div>
                                <button
                                    className="primary-btn"
                                    style={{ width: '100%' }}
                                    onClick={() => handleConnect(profile.name)}
                                >
                                    Connect Request
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default CoFounderMatchTab;
