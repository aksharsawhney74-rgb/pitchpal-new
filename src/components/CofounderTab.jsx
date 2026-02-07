import React, { useState, useEffect } from 'react';
import { generateCofounderQuestions, generateCofounderStrategy } from '../services/ai';

function CofounderTab({ interviewData }) {
    const [step, setStep] = useState('INIT'); // INIT, QUESTIONS, THINKING, RESULT
    const [questions, setQuestions] = useState([]);
    const [currentQIndex, setCurrentQIndex] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [currentAnswer, setCurrentAnswer] = useState('');
    const [strategy, setStrategy] = useState(null);

    useEffect(() => {
        // Load questions on mount if not already loaded
        const startSession = async () => {
            setStep('LOADING_QUESTIONS');
            try {
                const qs = await generateCofounderQuestions(interviewData.idea);
                setQuestions(qs);
                setStep('QUESTIONS');
            } catch (error) {
                console.error(error);
                setStep('INIT'); // Retry state
            }
        };
        startSession();
    }, [interviewData]);

    const handleAnswerSubmit = async (e) => {
        e.preventDefault();
        if (!currentAnswer.trim()) return;

        const newAnswers = [...answers, { question: questions[currentQIndex], answer: currentAnswer }];
        setAnswers(newAnswers);
        setCurrentAnswer('');

        if (currentQIndex < questions.length - 1) {
            setCurrentQIndex(currentQIndex + 1);
        } else {
            // All questions answered
            setStep('THINKING');
            try {
                const strat = await generateCofounderStrategy(interviewData.idea, newAnswers);
                setStrategy(strat);
                setStep('RESULT');
            } catch (error) {
                console.error(error);
                alert("Thinking failed. Try again.");
                setStep('QUESTIONS'); // Fallback
            }
        }
    };

    if (step === 'LOADING_QUESTIONS') return (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="animate-spin" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🤔</div>
            <h3>Your AI Co-Founder is reviewing your idea...</h3>
            <p>Preparing some tough questions.</p>
        </div>
    );

    if (step === 'THINKING') return (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="animate-spin" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🧠</div>
            <h3>Analyzing your answers...</h3>
            <p>Formulating the Master Strategy.</p>
        </div>
    );

    if (step === 'RESULT' && strategy) return (
        <div className="cofounder-result fade-in">
            <header style={{ marginBottom: '2rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🤝 The Co-Founder's Strategy</h2>
                <div style={{
                    background: '#000',
                    color: '#fff',
                    padding: '0.5rem 1rem',
                    borderRadius: '20px',
                    display: 'inline-block',
                    marginTop: '0.5rem',
                    fontSize: '0.9rem'
                }}>
                    Verdict: {strategy.verdict}
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                <div className="glass-card" style={{ padding: '2rem', borderLeft: '4px solid #ff3b30' }}>
                    <h3 style={{ marginTop: 0, color: '#ff3b30' }}>The Problem</h3>
                    <p style={{ fontSize: '1.2rem', lineHeight: '1.6' }}>{strategy.problemStatement}</p>
                </div>

                <div className="glass-card" style={{ padding: '2rem', borderLeft: '4px solid #007aff' }}>
                    <h3 style={{ marginTop: 0, color: '#007aff' }}>Ideal Customer Profile (ICP)</h3>
                    <p style={{ fontSize: '1.1rem' }}>{strategy.icp}</p>
                </div>

                <div className="glass-card" style={{ padding: '2rem', borderLeft: '4px solid #34c759' }}>
                    <h3 style={{ marginTop: 0, color: '#34c759' }}>Value Proposition</h3>
                    <p style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{strategy.valueProp}</p>
                </div>

                <div className="glass-card" style={{ padding: '2rem', borderLeft: '4px solid #ff9500' }}>
                    <h3 style={{ marginTop: 0, color: '#ff9500' }}>MVP Scope (Build This First)</h3>
                    <p style={{ whiteSpace: 'pre-line' }}>{strategy.mvpScope}</p>
                </div>
            </div>

            <button
                className="secondary-btn"
                onClick={() => { setStep('LOADING_QUESTIONS'); setAnswers([]); setCurrentQIndex(0); }}
                style={{ marginTop: '2rem' }}
            >
                🔄 Restart Session
            </button>
        </div>
    );

    return (
        <div className="cofounder-grill fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="glass-card" style={{ padding: '3rem' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <span style={{ textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.8rem', opacity: 0.5 }}>
                        Question {currentQIndex + 1} of {questions.length}
                    </span>
                    <h2 style={{ fontSize: '2rem', marginTop: '1rem', lineHeight: '1.4' }}>
                        {questions[currentQIndex]}
                    </h2>
                </div>

                <form onSubmit={handleAnswerSubmit}>
                    <textarea
                        className="input-field"
                        value={currentAnswer}
                        onChange={(e) => setCurrentAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                        rows={4}
                        autoFocus
                        style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="submit" className="primary-btn" disabled={!currentAnswer.trim()}>
                            {currentQIndex === questions.length - 1 ? "Get Strategy 🚀" : "Next Question →"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CofounderTab;
