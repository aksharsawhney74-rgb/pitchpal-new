import React, { useState, useEffect } from 'react';
import '../index.css';
import NetworkTab from './NetworkTab';
import WhiteSpaceTab from './WhiteSpaceTab';
import JourneyTab from './JourneyTab';
import SchemesTab from './SchemesTab';
import KhatabookTab from './KhatabookTab';
import PitchDeckTab from './PitchDeckTab';
import EquityTab from './EquityTab';
import CofounderTab from './CofounderTab';
import CoFounderMatchTab from './CoFounderMatchTab';
import IdeaValidationTab from './IdeaValidationTab';
import Chatbot from './Chatbot';
import { auth } from '../firebase';

function Dashboard({ interviewData, blueprint }) {
    const [activeTab, setActiveTab] = useState('whitespace');
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    const tabs = [
        { id: 'network', label: 'Twin Spirits' },
        { id: 'whitespace', label: 'White Space' },
        { id: 'journey', label: 'Journey Map' },
        { id: 'schemes', label: 'Govt Schemes' },
        { id: 'khatabook', label: 'Khatabook' },
        { id: 'pitchdeck', label: 'Pitch Deck' },
        { id: 'equity', label: 'Cap Table' },
        { id: 'cofounder', label: 'Co-Founder' },
        { id: 'matchmaking', label: 'Match Making' },
        { id: 'validation', label: 'Validator' }
    ];

    const userName = auth.currentUser?.displayName || "Founder";
    const userRole = interviewData?.profession || "Visionary";

    // Derived Stats
    const marketSize = blueprint?.marketWhiteSpace?.gap ? "High" : "TBD";
    const estimatedCost = blueprint?.financialBlueprint?.total || "₹0";

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleSignOut = () => {
        auth.signOut();
        window.location.reload();
    };

    return (
        <div className="dashboard-container fade-in">
            {/* Top Navigation Bar */}
            <header className="dashboard-nav">
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>PitchPal</h1>
                    <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.6 }}>Mission Control</p>
                </div>

                {/* Desktop Nav */}
                <nav className="nav-pills desktop-only">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>

                {/* Mobile Menu Toggle */}
                <button
                    className="mobile-menu-toggle mobile-only"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-primary)' }}
                >
                    ☰
                </button>

                {/* User Profile Section (Desktop) */}
                <div className="user-profile-header desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, fontWeight: '600' }}>{userName}</p>
                        <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.5 }}>{userRole}</p>
                        <button
                            onClick={handleSignOut}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#ff3b30',
                                fontSize: '0.7rem',
                                padding: 0,
                                cursor: 'pointer',
                                marginTop: '2px',
                                textDecoration: 'underline'
                            }}
                        >
                            Sign Out
                        </button>
                    </div>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--text-primary)', color: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                        {userName[0]}
                    </div>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="mobile-menu-overlay">
                    <div className="mobile-menu-content">
                        <button className="close-menu" onClick={() => setIsMobileMenuOpen(false)}>✕</button>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                className={`mobile-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setIsMobileMenuOpen(false);
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                            <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{userName}</p>
                            <button onClick={handleSignOut} style={{ color: '#ff3b30', background: 'none', border: 'none', fontSize: '1rem' }}>Sign Out</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Bento Grid */}
            <div className="dashboard-grid">

                {/* 1. Left Sidebar: Profile & Context */}
                <aside className="bento-card profile-card">
                    <img
                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                        alt="Profile"
                        className="profile-avatar"
                    />
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>{userName}</h2>
                    <p style={{ fontSize: '0.9rem', opacity: 0.7, marginBottom: '2rem' }}>{userRole}</p>

                    <div style={{ textAlign: 'left', width: '100%', padding: '0 1rem' }}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <p style={{ fontSize: '0.8rem', opacity: 0.5, marginBottom: '0.3rem', textTransform: 'uppercase' }}>Focus Area</p>
                            <p style={{ fontWeight: '600' }}>{interviewData?.idea || "Startup Concept"}</p>
                        </div>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <p style={{ fontSize: '0.8rem', opacity: 0.5, marginBottom: '0.3rem', textTransform: 'uppercase' }}>Location</p>
                            <p style={{ fontWeight: '600' }}>{interviewData?.district}, {interviewData?.location}</p>
                        </div>

                        <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: '12px', marginTop: 'auto' }}>
                            <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>Tech Level</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                <div style={{ flex: 1, height: '6px', background: 'var(--border-color)', borderRadius: '4px' }}>
                                    <div style={{ width: interviewData?.isTechnical === 'Technical' ? '90%' : '40%', height: '100%', background: '#34c759', borderRadius: '4px' }}></div>
                                </div>
                                <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{interviewData?.isTechnical === 'Technical' ? 'EXP' : 'BEG'}</span>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* 2. Center Panel: Dynamic Content (Replaces Tabs) */}
                <main className="bento-card main-content-display" style={{ padding: '0' }}>
                    <div style={{ height: '100%', overflowY: 'auto', padding: '1.5rem' }}>
                        {activeTab === 'network' && <NetworkTab interviewData={interviewData} />}
                        {activeTab === 'whitespace' && <WhiteSpaceTab interviewData={interviewData} blueprint={blueprint} />}
                        {activeTab === 'journey' && <JourneyTab interviewData={interviewData} />}
                        {activeTab === 'schemes' && <SchemesTab interviewData={interviewData} />}
                        {activeTab === 'khatabook' && <KhatabookTab />}
                        {activeTab === 'pitchdeck' && <PitchDeckTab interviewData={interviewData} blueprint={blueprint} />}
                        {activeTab === 'equity' && <EquityTab />}
                        {activeTab === 'cofounder' && <CofounderTab interviewData={interviewData} />}
                        {activeTab === 'matchmaking' && <CoFounderMatchTab interviewData={interviewData} />}
                        {activeTab === 'validation' && <IdeaValidationTab interviewData={interviewData} />}
                    </div>
                </main>

                {/* 3. Right Sidebar: Stats & Widgets */}
                <aside className="right-sidebar">

                    {/* Time / Progress Widget */}
                    <div className="bento-card" style={{ alignItems: 'center', textAlign: 'center' }}>
                        <h3 style={{ fontSize: '1rem', margin: '0 0 1rem 0' }}>Launch Readiness</h3>
                        <div className="progress-circle">
                            <div className="progress-text">
                                <span style={{ fontSize: '2rem', fontWeight: '700' }}>42%</span>
                                <br />
                                <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>Ready</span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="bento-card" style={{ padding: '1rem', textAlign: 'center' }}>
                            <p style={{ fontSize: '2rem', margin: 0 }}>4</p>
                            <p style={{ fontSize: '0.7rem', opacity: 0.6 }}>Team Size</p>
                        </div>
                        <div className="bento-card" style={{ padding: '1rem', textAlign: 'center' }}>
                            <p style={{ fontSize: '2rem', margin: 0 }}>12</p>
                            <p style={{ fontSize: '0.7rem', opacity: 0.6 }}>Mentors</p>
                        </div>
                    </div>

                    {/* Financial Summary */}
                    <div className="bento-card" style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Financials</h3>
                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                                <span style={{ opacity: 0.6 }}>Est. Cost</span>
                                <span>{estimatedCost}</span>
                            </div>
                            <div style={{ width: '100%', height: '4px', background: 'var(--border-color)', borderRadius: '2px' }}>
                                <div style={{ width: '70%', height: '100%', background: '#007aff', borderRadius: '2px' }}></div>
                            </div>
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                                <span style={{ opacity: 0.6 }}>Runway</span>
                                <span>6 Months</span>
                            </div>
                            <div style={{ width: '100%', height: '4px', background: 'var(--border-color)', borderRadius: '2px' }}>
                                <div style={{ width: '40%', height: '100%', background: '#ff3b30', borderRadius: '2px' }}></div>
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto', paddingTop: '1rem', textAlign: 'center' }}>
                            <button className="secondary" style={{ width: '100%', fontSize: '0.8rem' }}>View Full Report</button>
                        </div>
                    </div>

                </aside>
            </div>

            <Chatbot />
        </div>
    );
}

export default Dashboard;
