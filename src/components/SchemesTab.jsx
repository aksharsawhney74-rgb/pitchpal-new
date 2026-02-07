import React, { useState, useEffect } from 'react';
import { generateGovernmentSchemes } from '../services/ai';

function SchemesTab({ interviewData }) {
    const [schemes, setSchemes] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        if (!interviewData?.idea) return;

        const fetchSchemes = async () => {
            try {
                const cacheKey = `schemes_v2_${interviewData.idea}_${interviewData.location}`; // Changed key to bust old cache

                // Only check cache if we haven't manually retried
                if (retryCount === 0) {
                    const cached = localStorage.getItem(cacheKey);
                    if (cached) {
                        const parsed = JSON.parse(cached);
                        // Double check if cached data is valid (not empty)
                        if (parsed.national?.length > 0 || parsed.state?.length > 0) {
                            setSchemes(parsed);
                            setLoading(false);
                            return;
                        }
                    }
                }

                setLoading(true);
                const data = await generateGovernmentSchemes(
                    interviewData.idea,
                    interviewData.location,
                    interviewData.district
                );

                setSchemes(data);
                localStorage.setItem(cacheKey, JSON.stringify(data));
                setError(null);
            } catch (err) {
                console.error(err);
                setError("Failed to fetch government schemes. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchSchemes();
    }, [interviewData, retryCount]);

    const handleForceRetry = () => {
        setSchemes(null);
        setRetryCount(prev => prev + 1);
    };

    if (loading) return (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="animate-spin" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🏛️</div>
            <h3 style={{ marginBottom: '0.5rem' }}>Scanning Government Database...</h3>
            <p>Identifying grants and subsidies for {interviewData?.location}...</p>
        </div>
    );

    if (error) return (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: '#ff3b30' }}>
            <p>{error}</p>
            <button className="primary-btn" onClick={() => window.location.reload()} style={{ width: 'auto', marginTop: '1rem' }}>
                Retry Search
            </button>
        </div>
    );

    return (
        <div className="schemes-container fade-in">
            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    🏛️ Government Support
                </h2>
                <p>Official schemes and subsidies tailored for your startup in <strong>{interviewData?.location}</strong>.</p>
            </div>

            {/* Empty State */}
            {(!schemes || (schemes.national.length === 0 && schemes.state.length === 0)) && (
                <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.7 }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤷‍♂️</div>
                    <h3>Oops! No specific schemes found.</h3>
                    <p>It seems there are no active government schemes matching your exact criteria right now.</p>
                    <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Try broadening your startup description or check back later.</p>
                    <button
                        className="primary-btn"
                        onClick={handleForceRetry}
                        style={{ marginTop: '1.5rem', width: 'auto' }}
                    >
                        🔄 Check Again (Force Update)
                    </button>
                </div>
            )}

            {/* National Schemes */}
            {schemes?.national?.length > 0 && (
                <>
                    <h3 style={{ borderBottom: '1px solid rgba(0,0,0,0.1)', paddingBottom: '0.5rem', marginTop: '2rem' }}>🇮🇳 National Schemes</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
                        {schemes.national.map((scheme, idx) => (
                            <SchemeCard key={idx} scheme={scheme} type="national" />
                        ))}
                    </div>
                </>
            )}

            {/* State Schemes */}
            {schemes?.state?.length > 0 && (
                <>
                    <h3 style={{ borderBottom: '1px solid rgba(0,0,0,0.1)', paddingBottom: '0.5rem', marginTop: '3rem' }}>📍 {interviewData?.location} State Schemes</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
                        {schemes.state.map((scheme, idx) => (
                            <SchemeCard key={idx} scheme={scheme} type="state" />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

function SchemeCard({ scheme, type }) {
    return (
        <div style={{
            background: 'rgba(255,255,255,0.5)',
            border: '1px solid rgba(0,0,0,0.1)',
            borderRadius: '16px',
            padding: '1.5rem',
            transition: 'transform 0.2s',
            boxShadow: '0 4px 6px rgba(0,0,0,0.02)'
        }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span style={{
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    color: type === 'national' ? '#ff9500' : '#007aff',
                    background: type === 'national' ? 'rgba(255, 149, 0, 0.1)' : 'rgba(0, 122, 255, 0.1)',
                    padding: '4px 8px',
                    borderRadius: '4px'
                }}>
                    {scheme.ministry}
                </span>
            </div>
            <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>{scheme.name}</h4>
            <p style={{ fontSize: '0.9rem', marginBottom: '1rem', lineHeight: '1.4' }}>{scheme.benefit}</p>

            <div style={{ fontSize: '0.85rem', marginBottom: '1.5rem', padding: '0.8rem', background: 'rgba(0,0,0,0.03)', borderRadius: '8px' }}>
                <strong>Eligibility:</strong> {scheme.eligibility}
            </div>

            <a
                href={scheme.link}
                target="_blank"
                rel="noopener noreferrer"
                className="secondary"
                style={{
                    display: 'block',
                    textAlign: 'center',
                    textDecoration: 'none',
                    padding: '0.8rem',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)'
                }}
            >
                View Details ↗
            </a>
        </div>
    );
}

export default SchemesTab;
