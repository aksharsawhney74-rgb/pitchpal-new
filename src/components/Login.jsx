import React, { useState } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';

export default function Login({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
            } else {
                await createUserWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            setError(err.message);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'var(--login-bg)',
            color: 'var(--login-text)',
            fontFamily: "'Inter', sans-serif",
            overflow: 'hidden',
            zIndex: 9999
        }}>
            <style>
                {`
                    :root {
                        --login-bg: #F5F5DC; /* Beige for Light Mode */
                        --login-text: #1d1d1f;
                        --login-input-bg: rgba(0, 0, 0, 0.05);
                        --login-input-border: rgba(0, 0, 0, 0.1);
                        --login-orb-outer: radial-gradient(circle at 30% 30%, #a3e635, #4d7c0f, #1a2e05);
                        --login-btn-bg: #000;
                        --login-btn-text: #fff;
                    }
                    [data-theme='dark'] {
                        --login-bg: #000000; /* Black for Dark Mode */
                        --login-text: #ffffff;
                        --login-input-bg: #111;
                        --login-input-border: #333;
                        --login-orb-outer: radial-gradient(circle at 30% 30%, #ecfccb, #84cc16, #3f6212);
                        --login-btn-bg: #CCFF00;
                        --login-btn-text: #000;
                    }

                    @keyframes pulse-glow {
                        0% { box-shadow: 0 0 20px rgba(204, 255, 0, 0.2); }
                        50% { box-shadow: 0 0 40px rgba(204, 255, 0, 0.4); }
                        100% { box-shadow: 0 0 20px rgba(204, 255, 0, 0.2); }
                    }
                    @keyframes float {
                        0% { transform: translateY(0px); }
                        50% { transform: translateY(-10px); }
                        100% { transform: translateY(0px); }
                    }
                    .input-field:focus {
                        border-color: var(--login-btn-bg) !important;
                        box-shadow: 0 0 0 1px var(--login-btn-bg) !important;
                    }
                    .social-btn {
                        background: var(--login-input-bg) !important;
                        border: 1px solid var(--login-input-border) !important;
                        color: var(--login-text) !important;
                    }
                    .social-btn:hover {
                        background: rgba(128,128,128,0.1) !important;
                    }
                `}
            </style>

            {/* Background Texture/Gradient */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '400px',
                background: 'radial-gradient(circle at center, rgba(100, 100, 100, 0.1) 0%, transparent 70%)',
                zIndex: 0
            }}></div>

            <div className="login-card fade-in" style={{
                width: '100%',
                maxWidth: '400px',
                padding: '2rem',
                zIndex: 1,
                position: 'relative'
            }}>
                {/* Header Section with Orb */}
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        margin: '0 auto 2rem auto',
                        borderRadius: '50%',
                        background: 'var(--login-orb-outer)',
                        animation: 'pulse-glow 3s infinite, float 6s ease-in-out infinite',
                        position: 'relative',
                        boxShadow: 'inset -10px -10px 20px rgba(0,0,0,0.5), 0 0 30px rgba(132, 204, 22, 0.3)'
                    }}>
                        {/* Inner detail for orb */}
                        <div style={{
                            position: 'absolute',
                            top: '20%',
                            left: '20%',
                            width: '30%',
                            height: '30%',
                            background: 'radial-gradient(circle, rgba(255,255,255,0.8), transparent)',
                            borderRadius: '50%',
                            filter: 'blur(5px)'
                        }}></div>
                    </div>

                    <h1 style={{ fontSize: '2rem', fontWeight: '600', marginBottom: '0.5rem', letterSpacing: '-0.5px' }}>
                        {isLogin ? 'Welcome Back!' : 'Create Account'}
                    </h1>
                    <p style={{ color: 'var(--login-text)', opacity: 0.7, fontSize: '0.95rem', lineHeight: '1.5' }}>
                        {isLogin ? 'Sign in to access your startup blueprint.' : 'Begin your journey to unicorn status.'}
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleAuth}>
                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--login-text)', opacity: 0.6, fontWeight: '500' }}>Email address*</label>
                        <input
                            className="input-field"
                            type="email"
                            placeholder="example@gmail.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '14px 16px',
                                background: 'var(--login-input-bg)',
                                border: '1px solid var(--login-input-border)',
                                borderRadius: '12px',
                                color: 'var(--login-text)',
                                fontSize: '1rem',
                                outline: 'none',
                                transition: 'all 0.2s'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--login-text)', opacity: 0.6, fontWeight: '500' }}>Password*</label>
                        <input
                            className="input-field"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '14px 16px',
                                background: 'var(--login-input-bg)',
                                border: '1px solid var(--login-input-border)',
                                borderRadius: '12px',
                                color: 'var(--login-text)',
                                fontSize: '1rem',
                                outline: 'none',
                                transition: 'all 0.2s'
                            }}
                        />
                    </div>

                    {error && <p style={{ color: '#ff4d4d', fontSize: '0.9rem', marginBottom: '1rem', padding: '10px', background: 'rgba(255, 77, 77, 0.1)', borderRadius: '8px', textAlign: 'center' }}>{error}</p>}

                    <button type="submit" style={{
                        width: '100%',
                        padding: '16px',
                        background: 'var(--login-btn-bg)',
                        color: 'var(--login-btn-text)',
                        border: 'none',
                        borderRadius: '30px',
                        fontSize: '1rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        transition: 'transform 0.2s',
                        marginBottom: '2rem',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                    }}>
                        {isLogin ? 'Sign In' : 'Sign Up'}
                    </button>
                </form>

                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', color: 'var(--login-text)', opacity: 0.5 }}>
                    <div style={{ flex: 1, height: '1px', background: 'currentColor' }}></div>
                    <span style={{ padding: '0 15px', fontSize: '0.8rem' }}>Or continue with</span>
                    <div style={{ flex: 1, height: '1px', background: 'currentColor' }}></div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <button
                        className="social-btn"
                        onClick={handleGoogleLogin}
                        style={{
                            flex: 1,
                            padding: '12px',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'background 0.2s'
                        }}
                    >
                        <svg width="20" height="20" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '8px' }}>
                            <path d="M17.64 9.20455C17.64 8.56636 17.5827 7.95273 17.4764 7.36364H9V10.845H13.8436C13.635 11.97 13.0009 12.9232 12.0477 13.5614V15.8195H14.9564C16.6582 14.2527 17.64 11.9455 17.64 9.20455Z" fill="#4285F4" />
                            <path d="M9 18C11.43 18 13.4673 17.1941 15.9564 15.8195L13.0477 13.5614C12.2414 14.1014 11.2105 14.4136 9 14.4136C6.65591 14.4136 4.67182 12.8305 3.96409 10.7045H0.957275V13.0364C2.43 15.96 5.48182 18 9 18Z" fill="#34A853" />
                            <path d="M3.96409 10.7045C3.78409 10.1632 3.68182 9.58909 3.68182 9C3.68182 8.41091 3.78409 7.83682 3.96409 7.29545V4.96364H0.957275C0.347727 6.17727 0 7.55182 0 9C0 10.4482 0.347727 11.8227 0.957275 13.0364L3.96409 10.7045Z" fill="#FBBC05" />
                            <path d="M9 3.58636C10.3214 3.58636 11.5077 4.04182 12.4405 4.93227L14.9973 2.37545C13.4673 0.949091 11.43 0 9 0C5.48182 0 2.43 2.04 0.957275 4.96364L3.96409 7.29545C4.67182 5.16955 6.65591 3.58636 9 3.58636Z" fill="#EA4335" />
                        </svg>
                        Google
                    </button>
                    <button
                        className="social-btn"
                        style={{
                            flex: 1,
                            padding: '12px',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'background 0.2s'
                        }}
                    >
                        <span style={{ fontSize: '1.2rem', marginRight: '8px' }}></span> Apple
                    </button>
                </div>

                <div style={{ textAlign: 'center' }}>
                    <p style={{ color: 'var(--login-text)', opacity: 0.8, fontSize: '0.9rem' }}>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <span
                            onClick={() => setIsLogin(!isLogin)}
                            style={{ color: 'var(--login-btn-bg)', cursor: 'pointer', fontWeight: 600 }}
                        >
                            {isLogin ? "Sign up" : "Sign in"}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}
