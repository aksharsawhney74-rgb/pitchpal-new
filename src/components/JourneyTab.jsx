import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { generateStartupJourney } from '../services/ai';
import confetti from 'canvas-confetti';

function JourneyTab({ interviewData }) {
    const [journey, setJourney] = useState([]);
    const [currentStage, setCurrentStage] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadJourney() {
            if (!auth.currentUser || !interviewData) return;

            const journeyRef = doc(db, "user_journeys", auth.currentUser.uid);
            const docSnap = await getDoc(journeyRef);

            if (docSnap.exists()) {
                // Load existing journey
                const data = docSnap.data();
                setJourney(data.stages);
                setCurrentStage(data.currentStage || 0);
                setLoading(false);
            } else {
                // Generate new journey via AI
                try {
                    const aiStages = await generateStartupJourney(interviewData.idea, interviewData.profession);
                    if (aiStages.length > 0) {
                        await setDoc(journeyRef, {
                            stages: aiStages,
                            currentStage: 0,
                            lastUpdated: new Date()
                        });
                        setJourney(aiStages);
                    }
                } catch (e) {
                    console.error("Error generating journey", e);
                } finally {
                    setLoading(false);
                }
            }
        }
        loadJourney();
    }, [interviewData]);

    const markComplete = async () => {
        if (currentStage >= journey.length - 1) return; // Already finished

        // Celebration Confetti
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });

        const nextStage = currentStage + 1;
        setCurrentStage(nextStage);

        // Save to Firestore
        if (auth.currentUser) {
            const journeyRef = doc(db, "user_journeys", auth.currentUser.uid);
            await updateDoc(journeyRef, {
                currentStage: nextStage,
                lastUpdated: new Date()
            });
        }
    };

    if (loading) return (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
            <div className="animate-spin" style={{ fontSize: '2rem', marginBottom: '1rem' }}>🗺️</div>
            <p>Charting your course to unicorn status...</p>
        </div>
    );

    if (journey.length === 0) return <div>Failed to load journey. Please refresh.</div>;

    const activeStageData = journey[currentStage];

    return (
        <div className="journey-tab fade-in" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 350px', gap: '2rem' }}>

            {/* Left: The Timeline */}
            <div className="journey-timeline">
                <h3 style={{ marginBottom: '1.5rem' }}>Your Founder's Path</h3>
                <div style={{ position: 'relative', borderLeft: '2px solid rgba(0,0,0,0.1)', marginLeft: '1rem', paddingLeft: '2rem' }}>
                    {journey.map((stage, index) => {
                        const isCompleted = index < currentStage;
                        const isActive = index === currentStage;
                        const isLocked = index > currentStage;

                        return (
                            <div key={index} style={{ marginBottom: '2rem', position: 'relative', opacity: isLocked ? 0.5 : 1 }}>
                                {/* Timeline Dot */}
                                <div style={{
                                    position: 'absolute',
                                    left: '-2.6rem',
                                    top: '0',
                                    width: '1.2rem',
                                    height: '1.2rem',
                                    borderRadius: '50%',
                                    background: isCompleted ? 'var(--highlight)' : isActive ? 'var(--text-primary)' : 'var(--bg-secondary)',
                                    border: '2px solid var(--bg-card)',
                                    boxShadow: '0 0 0 2px var(--border-color)'
                                }}></div>

                                <h4 style={{ margin: '0 0 0.5rem 0', color: isActive ? 'var(--highlight)' : 'inherit' }}>
                                    {stage.title} {isCompleted && '✅'}
                                </h4>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{stage.description}</p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Right: Active Mission Control */}
            <div className="journey-active-card">
                <div className="glass-card" style={{ position: 'sticky', top: '2rem', borderTop: '4px solid var(--highlight)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600, color: 'var(--highlight)' }}>
                            CURRENT MISSION
                        </span>
                        <span style={{ fontSize: '1.5rem' }}>🎯</span>
                    </div>

                    <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>{activeStageData.title}</h2>

                    <div style={{ background: 'rgba(0,0,0,0.03)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                        <h5 style={{ margin: '0 0 0.5rem 0' }}>💰 Capital Required</h5>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>{activeStageData.estimatedCost}</p>
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <h5 style={{ margin: '0 0 0.5rem 0' }}>✅ Action Checklist</h5>
                        <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.9rem' }}>
                            {activeStageData.checklist.map((item, i) => (
                                <li key={i} style={{ marginBottom: '0.5rem' }}>{item}</li>
                            ))}
                        </ul>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <h5 style={{ margin: '0 0 0.5rem 0' }}>⚡ Growth Hack</h5>
                        <p style={{ fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                            "{activeStageData.growthHacks}"
                        </p>
                    </div>

                    <button
                        className="primary-btn elite-btn-gradient"
                        style={{ width: '100%', padding: '1rem' }}
                        onClick={markComplete}
                    >
                        Mark Stage Complete
                    </button>
                    <p style={{ textAlign: 'center', fontSize: '0.8rem', marginTop: '1rem', opacity: 0.6 }}>
                        Advancing unlocks the next phase.
                    </p>
                </div>
            </div>

        </div>
    );
}

export default JourneyTab;
