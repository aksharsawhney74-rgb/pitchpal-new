import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';

function NetworkTab({ interviewData }) {
    const [level, setLevel] = useState('local'); // local, regional, national
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProfiles() {
            try {
                const q = query(collection(db, "startups"), orderBy("createdAt", "desc"));
                const snapshot = await getDocs(q);
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                // Filter out current user if needed (can be done by UID check if we had auth available here)
                // For now, we filter by location logic
                setProfiles(data);
            } catch (error) {
                console.error("Error fetching profiles:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchProfiles();
    }, []);

    // Filtering Logic
    const filteredProfiles = profiles.filter(p => {
        if (!interviewData) return false;

        const isSameDistrict = p.district?.toLowerCase() === interviewData.district?.toLowerCase();
        const isSameState = p.location?.toLowerCase() === interviewData.location?.toLowerCase();

        if (level === 'local') return isSameDistrict;
        if (level === 'regional') return isSameState && !isSameDistrict; // Same state, different district
        if (level === 'national') return !isSameState; // Different state entirely
        return false;
    });

    return (
        <div className="network-tab fade-in">
            <div className="tab-header" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', borderBottom: '1px solid rgba(0,0,0,0.1)', paddingBottom: '1rem' }}>
                {['local', 'regional', 'national'].map((l) => (
                    <button
                        key={l}
                        className={`filter-btn ${level === l ? 'active' : ''}`}
                        onClick={() => setLevel(l)}
                        style={{
                            textTransform: 'capitalize',
                            padding: '0.5rem 1.5rem',
                            borderRadius: '20px',
                            border: 'none',
                            background: level === l ? 'var(--text-primary)' : 'transparent',
                            color: level === l ? 'var(--bg-main)' : 'var(--text-secondary)',
                            cursor: 'pointer',
                            fontWeight: 600,
                            transition: 'all 0.2s ease'
                        }}
                    >
                        {l} Level
                    </button>
                ))}
            </div>

            <div className="results-grid">
                <h3 style={{ marginBottom: '1.5rem', fontWeight: 500 }}>
                    {level === 'local' && `Founders in ${interviewData?.district}`}
                    {level === 'regional' && `Founders in ${interviewData?.location}`}
                    {level === 'national' && `Founders across India`}
                </h3>

                {loading ? (
                    <p>Scanning network...</p>
                ) : filteredProfiles.length === 0 ? (
                    <div style={{ padding: '2rem', border: '1px dashed rgba(0,0,0,0.2)', borderRadius: '12px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No verified founders found in this specific area yet. <br />Be the pioneer! 🚀
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        {filteredProfiles.map(profile => (
                            <div key={profile.id} className="glass-card founder-card" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                    <span className="user-badge" style={{ fontSize: '0.7rem' }}>{profile.category || "Startup"}</span>
                                    <span style={{ fontSize: '1.2rem' }}>👤</span>
                                </div>
                                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>{profile.idea}</h4>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                    📍 {profile.district}, {profile.location}
                                </p>

                                <div className="tags" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {profile.tags?.map((tag, i) => (
                                        <span key={i} style={{ fontSize: '0.75rem', background: 'rgba(0,0,0,0.05)', padding: '2px 8px', borderRadius: '4px' }}>
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default NetworkTab;
