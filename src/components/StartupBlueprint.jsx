import React, { useState, useEffect, useRef } from 'react';
import '../index.css';
import { generateBlueprint, analyzeStartupIdea } from '../services/ai';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import html2pdf from 'html2pdf.js';

function StartupBlueprint({ data, onDataGenerated, onNext, onReset }) {
    const [blueprint, setBlueprint] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCommitmentModal, setShowCommitmentModal] = useState(false);
    const [copySuccess, setCopySuccess] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Feedback State
    const [feedback, setFeedback] = useState('');
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

    const blueprintRef = useRef(null);

    const handleCommitment = async () => {
        setIsSaving(true);
        try {
            // 1. Analyze Idea using AI
            const analysis = await analyzeStartupIdea(data.idea);

            // 2. Save to Firestore
            if (auth.currentUser) {
                await addDoc(collection(db, "startups"), {
                    uid: auth.currentUser.uid,
                    email: auth.currentUser.email,
                    idea: data.idea,
                    location: data.location,
                    district: data.district,
                    profession: data.profession,
                    techLevel: data.isTechnical,
                    category: analysis.category,
                    tags: analysis.tags,
                    createdAt: serverTimestamp()
                });
            }

            // 3. Proceed
            onNext();
        } catch (error) {
            console.error("Error saving startup:", error);
            // Proceed anyway so user isn't stuck
            onNext();
        } finally {
            setIsSaving(false);
        }
    };

    useEffect(() => {
        async function fetchBlueprint() {
            try {
                const result = await generateBlueprint(data);
                setBlueprint(result);
                if (onDataGenerated) onDataGenerated(result);
            } catch (err) {
                setError("Failed to generate blueprint. Please try again.");
            } finally {
                setLoading(false);
            }
        }
        fetchBlueprint();
    }, [data, onDataGenerated]);

    const copyToClipboard = (textToCopy) => {
        navigator.clipboard.writeText(textToCopy).then(() => {
            setCopySuccess('Copied!');
            setTimeout(() => setCopySuccess(''), 2000);
        });
    };

    const handleDownloadPDF = () => {
        if (!blueprintRef.current) return;

        const element = blueprintRef.current;
        const opt = {
            margin: 10,
            filename: `${data.idea.replace(/\s+/g, '_')}_Blueprint.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // Force download via Blob to stay on same page
        html2pdf().set(opt).from(element).output('blob').then((blob) => {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = opt.filename;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        });
    };

    const submitFeedback = (e) => {
        e.preventDefault();
        // In a real app, save to Firestore 'feedback' collection
        console.log("Feedback:", { rating, feedback });
        setFeedbackSubmitted(true);
    };

    if (loading) {
        return (
            <div className="glass-card fade-in" style={{ textAlign: 'center', padding: '4rem' }}>
                <h2>Analyzing Market Data...</h2>
                <div style={{ marginTop: '1rem', fontSize: '2rem' }} className="animate-spin">⚙️</div>
                <p style={{ marginTop: '1rem' }}>Constructing your strategic roadmap</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="glass-card fade-in" style={{ textAlign: 'center', padding: '2rem' }}>
                <h3 style={{ color: '#ff3b30' }}>Error</h3>
                <p>{error}</p>
                <button onClick={onReset} className="secondary" style={{ marginTop: '1rem' }}>Try Again</button>
            </div>
        );
    }

    return (
        <div className="glass-card blueprint-container fade-in">
            {/* Printable Content Wrapped in Ref */}
            <div ref={blueprintRef} style={{ padding: '1rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <h1>The Execution Plan</h1>
                    <p>Strategy for: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{data.idea}</span></p>
                </div>

                {/* 0. Vision of the Idea (The Core Essence) */}
                <div className="blueprint-section" style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)',
                    padding: '3rem 2rem',
                    borderRadius: '20px',
                    color: 'white',
                    marginBottom: '3rem',
                    textAlign: 'center',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    {/* Decorative Background Element */}
                    <div style={{ position: 'absolute', top: '-50%', right: '-10%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(255,215,0,0.1) 0%, transparent 70%)', borderRadius: '50%' }}></div>

                    <div style={{ position: 'relative', zIndex: 2 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.8rem', marginBottom: '1rem' }}>
                            <span style={{ fontSize: '1.5rem', background: 'rgba(255,255,255,0.1)', borderRadius: '8px', padding: '4px' }}>✨</span>
                            <span style={{ fontSize: '0.8rem', letterSpacing: '3px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>THE CORE ESSENCE</span>
                        </div>

                        <h2 style={{ fontSize: '2.5rem', textTransform: 'uppercase', margin: '0 0 2rem 0', fontWeight: '800', letterSpacing: '1px', color: 'white' }}>VISION OF THE IDEA</h2>

                        <p style={{ fontSize: '1.4rem', fontStyle: 'italic', fontWeight: '300', color: 'rgba(255,255,255,0.95)', maxWidth: '800px', margin: '0 auto', lineHeight: '1.6' }}>
                            "{blueprint.vision || `We will revolutionize ${data.profession} space by integrating AI and ${data.idea} to create a seamless future.`}"
                        </p>

                        <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'white' }}></span>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(255,255,255,0.3)' }}></span>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(255,255,255,0.3)' }}></span>
                            </div>
                            <span style={{ fontSize: '0.7rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)' }}>STRATEGIC FOCAL POINT</span>
                        </div>
                    </div>
                </div>

                {/* 1. Competitor Ghost Hunting */}
                <div className="blueprint-section" style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)',
                    padding: '2rem',
                    borderRadius: '20px',
                    color: 'white',
                    marginBottom: '2rem',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <div style={{ marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                            <span style={{ fontSize: '2rem' }}>👻</span>
                            <h4 style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase', margin: 0 }}>REALITY RECONNAISSANCE</h4>
                        </div>
                        <h2 style={{ fontSize: '2rem', textTransform: 'uppercase', margin: 0, fontWeight: '800', letterSpacing: '1px' }}>COMPETITOR GHOST HUNTING</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        {(Array.isArray(blueprint.competitorLandscape) ? blueprint.competitorLandscape : [{ name: "Local", advantage: blueprint.competitorLandscape?.local }, { name: "Regional", advantage: blueprint.competitorLandscape?.regional }, { name: "National", advantage: blueprint.competitorLandscape?.national }]).map((comp, i) => (
                            <div key={i} style={{
                                background: 'rgba(255,255,255,0.05)',
                                padding: '1.5rem',
                                borderRadius: '16px',
                                border: '1px solid rgba(255,255,255,0.05)',
                                display: 'flex',
                                flexDirection: 'column'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#fff' }}>{comp.name || "Unknown Competitor"} <span style={{ fontSize: '0.8rem', opacity: 0.7, color: '#aaa' }}>({comp.type || "competitor"})</span></h3>
                                    <span style={{ opacity: 0.5, color: '#fff' }}>↗</span>
                                </div>
                                <div style={{ marginTop: 'auto' }}>
                                    <strong style={{ display: 'block', fontSize: '0.7rem', color: '#888', marginBottom: '0.5rem', letterSpacing: '1px' }}>HAUNTING ADVANTAGE:</strong>
                                    <p style={{ fontSize: '0.95rem', fontStyle: 'italic', color: 'rgba(255,255,255,0.9)', lineHeight: '1.6' }}>
                                        "{comp.advantage || comp}"
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. Domain Consultants (Networking) */}
                <div className="blueprint-section" style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)',
                    padding: '2rem',
                    borderRadius: '20px',
                    color: 'white',
                    marginBottom: '2rem',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <div style={{ marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                            <span style={{ fontSize: '2rem' }}>🤝</span>
                            <h4 style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase', margin: 0 }}>EXPERT NETWORK</h4>
                        </div>
                        <h2 style={{ fontSize: '2rem', textTransform: 'uppercase', margin: 0, fontWeight: '800', letterSpacing: '1px' }}>DOMAIN CONSULTANTS</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        {(Array.isArray(blueprint.networking) ? blueprint.networking : [{ name: "Key Figures", role: "Network Focus", insight: blueprint.networking?.figures + " " + blueprint.networking?.message }]).map((expert, i) => (
                            <div key={i} style={{
                                background: 'rgba(255,255,255,0.05)',
                                padding: '1.5rem',
                                borderRadius: '16px',
                                border: '1px solid rgba(255,255,255,0.05)'
                            }}>
                                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.3rem', color: '#fff' }}>{expert.name || "Expert"}</h3>
                                <strong style={{ display: 'block', color: '#4d9fff', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '1rem' }}>
                                    {expert.role || "Consultant"}
                                </strong>
                                <p style={{ fontSize: '0.95rem', fontStyle: 'italic', color: 'rgba(255,255,255,0.9)', lineHeight: '1.6' }}>
                                    "{expert.insight || expert}"
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2a. Founder's Manifesto */}
                <div className="blueprint-section" style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)',
                    padding: '3rem',
                    borderRadius: '30px',
                    color: 'white',
                    marginBottom: '3rem',
                    border: '1px solid rgba(255,255,255,0.1)',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
                    position: 'relative'
                }}>
                    <p style={{
                        fontSize: '1.2rem',
                        lineHeight: '1.8',
                        fontStyle: 'italic',
                        color: 'rgba(255,255,255,0.9)',
                        fontWeight: '500',
                        textAlign: 'justify'
                    }}>
                        "{blueprint.manifesto || `LISTEN UP! This isn't just a ${data.idea}; it's a REVOLUTION. You are uniquely positioned to disrupt the ${data.profession} industry. The market is sleeping, and you are the wake-up call. Build fast, break things, and own the future. The data is the GOLDMINE. Let's get this paper!`}"
                    </p>
                </div>

                {/* 2b. Marketing Fire */}
                <div className="blueprint-section" style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)',
                    padding: '2.5rem',
                    borderRadius: '30px',
                    color: 'white',
                    marginBottom: '3rem',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                    border: '1px solid rgba(255,255,255,0.05)'
                }}>
                    <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '2rem' }}>🚀</span>
                        <h2 style={{ fontSize: '2rem', textTransform: 'uppercase', margin: 0, fontWeight: '800', letterSpacing: '1px' }}>MARKETING FIRE</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                        {(blueprint.marketingFire || [
                            "Disrupt the Status Quo.",
                            `The Future of ${data.profession} is Here.`,
                            "Stop Dreaming. Start Scaling."
                        ]).map((slogan, i) => (
                            <div key={i} style={{
                                background: 'rgba(255,255,255,0.05)',
                                padding: '1.5rem',
                                borderRadius: '16px',
                                border: '1px solid rgba(255,255,255,0.05)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                textAlign: 'center'
                            }}>
                                <p style={{ fontSize: '1.1rem', fontWeight: '600', margin: 0, color: 'rgba(255,255,255,0.9)' }}>
                                    {slogan}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. Market White Space */}
                <div className="blueprint-section" style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)', padding: '2rem', borderRadius: '20px', color: 'white', marginBottom: '2rem', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#5ac8fa', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>2. Market "White Space"</h3>
                    <div style={{ marginBottom: '1rem' }}>
                        <strong style={{ color: '#5ac8fa', textTransform: 'uppercase', fontSize: '0.9rem' }}>The Gap</strong>
                        <p style={{ fontSize: '1.1rem', marginTop: '0.5rem' }}>{blueprint.marketWhiteSpace.gap}</p>
                    </div>
                    <div>
                        <strong style={{ color: '#5ac8fa', textTransform: 'uppercase', fontSize: '0.9rem' }}>Your UVP</strong>
                        <p style={{ fontSize: '1.1rem', marginTop: '0.5rem', fontWeight: 600 }}>{blueprint.marketWhiteSpace.uvp}</p>
                    </div>
                </div>

                {/* 3. Business Model */}
                <div className="blueprint-section" style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)', padding: '2rem', borderRadius: '20px', color: 'white', marginBottom: '2rem', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#ff2d55', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>3. Business Model</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div>
                            <strong style={{ color: '#ff2d55', display: 'block', marginBottom: '0.5rem' }}>REVENUE STREAMS</strong>
                            <p>{blueprint.businessModel.revenueStreams}</p>
                        </div>
                        <div>
                            <strong style={{ color: '#ff2d55', display: 'block', marginBottom: '0.5rem' }}>COST STRUCTURE</strong>
                            <p>{blueprint.businessModel.costs}</p>
                        </div>
                    </div>
                    <div style={{ marginTop: '1.5rem', background: 'rgba(255, 45, 85, 0.1)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255, 45, 85, 0.3)' }}>
                        <strong>Core Model:</strong> {blueprint.businessModel.model}
                    </div>
                </div>

                {/* 4. Government Support */}
                <div className="blueprint-section" style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)', padding: '2rem', borderRadius: '20px', color: 'white', marginBottom: '2rem', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#ff9500', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>4. Government Support</h3>
                    <p><strong>Schemes:</strong> {blueprint.governmentSupport.schemes}</p>
                    <p style={{ marginTop: '1rem' }}><strong>Licenses Required:</strong> {blueprint.governmentSupport.licenses}</p>
                </div>

                {/* 5. Investment Strategy */}
                <div className="blueprint-section" style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)', padding: '2rem', borderRadius: '20px', color: 'white', marginBottom: '2rem', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#bf5af2', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>5. Investment Strategy</h3>
                    <p style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>{blueprint.investmentStrategy}</p>
                </div>


                {/* 6. Scaling Roadmap */}
                {/* 6. Execution Roadmap (Timeline) */}
                {(blueprint.executionRoadmap || blueprint.scalingRoadmap) && (
                    <div className="blueprint-section" style={{
                        background: '#1a1a1a',
                        padding: '3rem 2rem',
                        borderRadius: '20px',
                        color: 'white',
                        marginBottom: '2rem',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                            <h4 style={{ color: '#fff', letterSpacing: '2px', fontSize: '0.8rem', textTransform: 'uppercase', opacity: 0.7 }}>GROWTH TRAJECTORY</h4>
                            <h2 style={{ color: 'white', margin: '0.5rem 0 0 0', fontSize: '2.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>THE EXECUTION ROADMAP</h2>
                        </div>

                        <div style={{ position: 'relative', paddingLeft: '20px' }}>
                            {/* Vertical Line */}
                            <div style={{
                                position: 'absolute',
                                left: '39px',
                                top: '0',
                                bottom: '0',
                                width: '2px',
                                background: 'rgba(255,255,255,0.1)'
                            }}></div>

                            {(blueprint.executionRoadmap || []).map((step, index) => (
                                <div key={index} style={{ display: 'flex', marginBottom: '3rem', position: 'relative' }}>
                                    {/* Step Bubble */}
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        background: '#00ccaa',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.6rem',
                                        fontWeight: 'bold',
                                        color: '#000',
                                        flexShrink: 0,
                                        zIndex: 2,
                                        marginRight: '2rem',
                                        border: '4px solid #1a1a1a'
                                    }}>
                                        {step.step ? step.step.replace('Step ', '') : index + 1}
                                    </div>

                                    {/* Content Card */}
                                    <div style={{
                                        background: 'rgba(255,255,255,0.03)',
                                        borderRadius: '12px',
                                        padding: '1.5rem',
                                        flex: 1,
                                        border: '1px solid rgba(255,255,255,0.05)'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                                            <span style={{
                                                textTransform: 'uppercase',
                                                fontSize: '0.7rem',
                                                letterSpacing: '1px',
                                                color: 'rgba(255,255,255,0.5)',
                                                width: '80px'
                                            }}>
                                                {step.month}
                                            </span>
                                            <div style={{
                                                background: 'rgba(255,255,255,0.1)',
                                                padding: '4px 12px',
                                                borderRadius: '4px',
                                                fontSize: '0.7rem',
                                                color: '#fff',
                                                flex: 1
                                            }}>
                                                <strong>KPI:</strong> {step.kpi}
                                            </div>
                                        </div>
                                        <h3 style={{ margin: 0, fontSize: '1.4rem', fontStyle: 'italic', fontWeight: '500' }}>"{step.title}"</h3>
                                    </div>
                                </div>
                            ))}

                            {/* Fallback for old data version */}
                            {(!blueprint.executionRoadmap && blueprint.scalingRoadmap) && (
                                <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
                                    Regenerate blueprint to see the detailed timeline.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Financial Blueprint Section */}
                {blueprint.financialBlueprint && (
                    <div className="blueprint-section" style={{
                        background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)',
                        padding: '2rem',
                        borderRadius: '20px',
                        color: 'white',
                        marginTop: '2rem',
                        marginBottom: '2rem',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
                            <h2 style={{ color: 'white', margin: 0, fontSize: '2rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Financial Blueprint</h2>
                            <h2 style={{ color: '#34c759', margin: 0, fontSize: '2.5rem' }}>{blueprint.financialBlueprint.total}</h2>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                            {blueprint.financialBlueprint.breakdown.map((item, index) => (
                                <div key={index} style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    padding: '1.5rem',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                        <h4 style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '0.8rem', textTransform: 'uppercase', maxWidth: '70%' }}>{item.title}</h4>
                                        <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.2rem' }}>{item.amount}</span>
                                    </div>
                                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', fontStyle: 'italic', margin: 0 }}>
                                        "{item.desc}"
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 9. Technical Execution Plan */}
                <div className="blueprint-section" style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)', padding: '2rem', borderRadius: '20px', color: 'white', marginBottom: '2rem', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#64d2ff', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>9. Technical Execution Plan</h3>
                    <p style={{ lineHeight: '1.6' }}>{blueprint.techExecution}</p>
                </div>
            </div>

            <div className="action-buttons" style={{ marginTop: '3rem', textAlign: 'center', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button className="primary-btn" onClick={handleDownloadPDF}>
                    📄 Download PDF Blueprint
                </button>
                <button className="primary-btn elite-btn-gradient" onClick={() => setShowCommitmentModal(true)}>
                    🚀 Next Step
                </button>
            </div>

            {/* Feedback Form */}
            <div className="blueprint-section" style={{ background: 'var(--bg-secondary)', padding: '2rem', borderRadius: '12px', marginTop: '4rem', borderTop: '1px solid var(--border-color)' }}>
                <h3 style={{ textAlign: 'center', marginBottom: '1rem', color: 'var(--text-primary)' }}>Rate this Strategy</h3>

                {feedbackSubmitted ? (
                    <div style={{ textAlign: 'center', color: '#34c759' }}>
                        <span style={{ fontSize: '2rem' }}>✅</span>
                        <p>Thank you for your feedback!</p>
                    </div>
                ) : (
                    <form onSubmit={submitFeedback} style={{ maxWidth: '400px', margin: '0 auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                    key={star}
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    style={{
                                        fontSize: '2rem',
                                        cursor: 'pointer',
                                        transition: 'transform 0.1s',
                                        transform: (hoverRating || rating) >= star ? 'scale(1.1)' : 'scale(1)',
                                        opacity: (hoverRating || rating) >= star ? 1 : 0.3
                                    }}
                                >
                                    ⭐
                                </span>
                            ))}
                        </div>
                        <textarea
                            placeholder="What did you think of this plan? Any missing details?"
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            rows="3"
                            style={{ width: '100%', marginBottom: '1rem' }}
                        />
                        <button type="submit" className="secondary-btn" disabled={rating === 0}>
                            Submit Feedback
                        </button>
                    </form>
                )}
            </div>

            {showCommitmentModal && (
                <div className="modal-overlay fade-in">
                    <div className="glass-card modal-content" style={{ maxWidth: '500px', textAlign: 'center' }}>
                        <h2>Decision Time</h2>
                        <p style={{ margin: '1rem 0' }}>Are you finally going to build this startup?</p>
                        <div className="modal-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}>
                            <button
                                className="secondary-btn"
                                onClick={onReset}
                            >
                                No, just exploring
                            </button>
                            <button
                                className="primary-btn elite-btn-gradient"
                                onClick={handleCommitment}
                                disabled={isSaving}
                            >
                                {isSaving ? "Saving..." : "Yes, I'm In"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="blueprint-section" style={{
                background: 'linear-gradient(135deg, #1a1a1a 0%, #000 100%)',
                padding: '2rem',
                borderRadius: '20px',
                color: 'white',
                marginTop: '2rem',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#fff', textTransform: 'uppercase', letterSpacing: '2px' }}>Project Context</h3>
                    <button
                        onClick={() => copyToClipboard(`PROJECT: ${data.idea}\nLOCATION: ${data.location}\nPROFESSION: ${data.profession}\nTECH_LEVEL: ${data.isTechnical}`)}
                        className="secondary"
                        style={{ width: 'auto', padding: '6px 16px', fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}
                    >
                        {copySuccess || '📋 Copy Context'}
                    </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
                        <strong style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Startup Idea</strong>
                        <span style={{ fontSize: '1rem' }}>{data.idea}</span>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
                        <strong style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Location</strong>
                        <span style={{ fontSize: '1rem' }}>{data.location}</span>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
                        <strong style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Founder Profile</strong>
                        <span style={{ fontSize: '1rem' }}>{data.profession}</span>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
                        <strong style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Tech Capability</strong>
                        <span style={{ fontSize: '1rem' }}>{data.isTechnical}</span>
                    </div>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginTop: '1.5rem', textAlign: 'center', fontStyle: 'italic' }}>
                    Save this context to maintain consistency in future chats.
                </p>
            </div>

            <button onClick={onReset} className="secondary" style={{ marginTop: '2rem' }}>
                Start Over
            </button>
        </div>
    );
}

export default StartupBlueprint;
