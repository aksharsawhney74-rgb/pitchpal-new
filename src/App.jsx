import React, { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Login from './components/Login';
import LandingPage from './components/LandingPage';
import ConsultantInterview from './components/ConsultantInterview';
import StartupBlueprint from './components/StartupBlueprint';
import Dashboard from './components/Dashboard';

function App() {
    const [user, setUser] = useState(null);
    const [showLanding, setShowLanding] = useState(true);
    const [interviewData, setInterviewData] = useState(null);
    const [blueprintData, setBlueprintData] = useState(null);
    const [currentView, setCurrentView] = useState('home'); // 'home', 'blueprint', 'dashboard'
    const [theme, setTheme] = useState('light');

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
        });
        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            setTheme('dark');
        }
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    const handleSignOut = () => {
        signOut(auth);
        setInterviewData(null);
        setBlueprintData(null); // Clear blueprint data on sign out
        setCurrentView('home'); // Reset view on sign out
    };

    return (
        <div style={{ width: '100%' }}>

            {showLanding ? (
                <LandingPage onGetStarted={() => setShowLanding(false)} />
            ) : (
                <>
                    {/* Theme Toggle Button */}
                    <button className="theme-toggle" onClick={toggleTheme}>
                        {theme === 'light' ? '🌙' : '☀️'}
                    </button>

                    {user && (
                        <nav style={{
                            position: 'fixed',
                            top: 20,
                            left: 20,
                            zIndex: 100
                        }}>
                            <button
                                className="secondary"
                                onClick={handleSignOut}
                                style={{ width: 'auto', padding: '10px 20px', fontSize: '0.8rem', opacity: 0.8 }}
                            >
                                Sign Out
                            </button>
                        </nav>
                    )}

                    {!user ? (
                        <Login onLogin={setUser} />
                    ) : (
                        <main className="app-main fade-in">
                            {currentView === 'home' && !interviewData && (
                                <ConsultantInterview
                                    onSubmit={(data) => {
                                        setInterviewData(data);
                                        setCurrentView('blueprint');
                                    }}
                                />
                            )}

                            {currentView === 'blueprint' && interviewData && (
                                <StartupBlueprint
                                    data={interviewData}
                                    onDataGenerated={setBlueprintData} // Capture blueprint data if needed
                                    onNext={() => setCurrentView('dashboard')}
                                    onReset={() => {
                                        setInterviewData(null);
                                        setCurrentView('home');
                                    }}
                                />
                            )}

                            {currentView === 'dashboard' && (
                                <Dashboard
                                    interviewData={interviewData}
                                    blueprint={blueprintData}
                                />
                            )}
                        </main>
                    )}
                </>
            )}
        </div>
    );
}

export default App;
