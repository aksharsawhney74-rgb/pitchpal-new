import React, { useState, useEffect } from 'react';
import { generateBlueOceanStrategy } from '../services/ai';

function WhiteSpaceTab({ interviewData, blueprint }) {
    const [strategy, setStrategy] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (interviewData?.idea && !strategy) {
            setLoading(true);
            generateBlueOceanStrategy(interviewData.idea)
                .then(data => {
                    if (data) {
                        setStrategy(data);
                    } else {
                        // Fallback data if AI fails
                        setStrategy({
                            eliminate: ["Complex processes", "Middlemen"],
                            reduce: ["Cost of entry", "Learning curve"],
                            raise: ["User experience", "Accessibility"],
                            create: ["Community-driven value", "AI personalization"],
                            tagline: "Simplifying the complex for everyone."
                        });
                    }
                })
                .catch(err => {
                    console.error(err);
                    setStrategy(null);
                })
                .finally(() => setLoading(false));
        }
    }, [interviewData]);

    return (
        <div className="white-space-tab fade-in">
            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>The White Space Analysis</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Identifying the gap where competition is irrelevant.</p>
            </div>

            {/* Existing Context from Blueprint */}
            {blueprint?.marketWhiteSpace && (
                <div className="glass-card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--text-primary)' }}>
                    <h4>Current Market Gap</h4>
                    <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{blueprint.marketWhiteSpace.gap}</p>
                    <p><strong>Your UVP:</strong> {blueprint.marketWhiteSpace.uvp}</p>
                </div>
            )}

            {/* Blue Ocean Grid */}
            <h3 style={{ marginBottom: '1rem' }}>Blue Ocean Strategy (ERRC Grid)</h3>

            {loading ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <div className="animate-spin" style={{ fontSize: '2rem', marginBottom: '1rem' }}>🌊</div>
                    <p>Analyzing market factors...</p>
                </div>
            ) : strategy ? (
                <div className="blue-ocean-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '1.5rem'
                }}>
                    <Card title="ELIMINATE" icon="🗑️" items={strategy.eliminate} color="#ff3b30" />
                    <Card title="REDUCE" icon="📉" items={strategy.reduce} color="#ffcc00" />
                    <Card title="RAISE" icon="📈" items={strategy.raise} color="#34c759" />
                    <Card title="CREATE" icon="✨" items={strategy.create} color="#007aff" />

                    <div style={{ gridColumn: '1 / -1', marginTop: '1rem', textAlign: 'center' }}>
                        <p style={{ fontSize: '1.2rem', fontWeight: 600, fontStyle: 'italic' }}>
                            "{strategy.tagline}"
                        </p>
                    </div>
                </div>
            ) : (
                <div className="glass-card">
                    <p>Analysis unavailable. Check connection.</p>
                </div>
            )}
        </div>
    );
}

function Card({ title, icon, items, color }) {
    return (
        <div className="glass-card" style={{ borderTop: `4px solid ${color}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span>{icon}</span>
                <h4 style={{ margin: 0 }}>{title}</h4>
            </div>
            <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {items?.map((item, i) => (
                    <li key={i} style={{ marginBottom: '0.5rem' }}>{item}</li>
                ))}
            </ul>
        </div>
    );
}

export default WhiteSpaceTab;
