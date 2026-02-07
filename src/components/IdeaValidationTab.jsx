import React, { useState, useEffect } from 'react';
import { generateIdeaValidation } from '../services/ai';

function IdeaValidationTab({ interviewData }) {
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchValidation = async () => {
            setLoading(true);
            try {
                const data = await generateIdeaValidation(interviewData.idea);
                setResult(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchValidation();
    }, [interviewData]);

    if (loading) return (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="animate-spin" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔦</div>
            <h3>Validating your hypothesis...</h3>
            <p>Scanning market signals, competition, and feasibility.</p>
        </div>
    );

    if (!result) return null;

    const getColor = (score) => {
        if (score >= 80) return '#34c759'; // Green
        if (score >= 60) return '#ff9500'; // Orange
        return '#ff3b30'; // Red
    };

    return (
        <div className="validation-container fade-in">
            <header style={{ marginBottom: '2rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>✅ Idea Validation Engine</h2>
                <p style={{ opacity: 0.6 }}>AI Analysis based on market signals and feasibility.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
                {/* Score Card */}
                <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{
                        width: '150px',
                        height: '150px',
                        borderRadius: '50%',
                        border: `10px solid ${getColor(result.scores.overall)}`,
                        margin: '0 auto 1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '3rem',
                        fontWeight: 'bold',
                        color: getColor(result.scores.overall)
                    }}>
                        {result.scores.overall}
                    </div>
                    <h3 style={{ margin: 0 }}>Validation Score</h3>
                    <p style={{ opacity: 0.8, marginTop: '0.5rem' }}>{result.scores.explanation}</p>
                </div>

                {/* Metrics Breakdown */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Detailed Breakdown</h3>
                    {[
                        { label: "Market Size", score: result.scores.market },
                        { label: "Competition (Low is Good)", score: 100 - result.scores.competition }, // Inverting for "Good" visual
                        { label: "Feasibility", score: result.scores.feasibility },
                        { label: "Differentiation", score: result.scores.differentiation }
                    ].map((metric, i) => (
                        <div key={i} style={{ marginBottom: '1.2rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontSize: '0.9rem' }}>
                                <span>{metric.label}</span>
                                <strong>{metric.score}/100</strong>
                            </div>
                            <div style={{ height: '8px', background: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{
                                    height: '100%',
                                    width: `${metric.score}%`,
                                    background: getColor(metric.score),
                                    transition: 'width 1s ease-out'
                                }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Signals Feed */}
            <div style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>📡 Market Signals (Simulated)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                    {result.signals.map((signal, i) => (
                        <div key={i} className="glass-card" style={{ padding: '1.2rem', borderLeft: `4px solid ${signal.sentiment === 'positive' ? '#34c759' : signal.sentiment === 'negative' ? '#ff3b30' : '#007aff'}` }}>
                            <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', opacity: 0.6, marginBottom: '0.5rem' }}>
                                {signal.source}
                            </div>
                            <p style={{ margin: 0, fontSize: '1rem' }}>"{signal.text}"</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Pivots */}
            <div style={{ marginTop: '3rem' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    🔄 Pivot Options <span style={{ fontSize: '0.8rem', fontWeight: 'normal', opacity: 0.6 }}>(If you need to change direction)</span>
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {result.pivots.map((pivot, i) => (
                        <div key={i} className="glass-card" style={{ padding: '1.5rem', background: 'rgba(255, 255, 255, 0.5)' }}>
                            <h4 style={{ marginTop: 0, color: '#007aff' }}>{pivot.title}</h4>
                            <p style={{ margin: 0, fontSize: '0.95rem', opacity: 0.8 }}>{pivot.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default IdeaValidationTab;
