import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import {
    collection,
    addDoc,
    query,
    where,
    onSnapshot,
    serverTimestamp,
    deleteDoc,
    doc
} from 'firebase/firestore';

function EquityTab() {
    const [investors, setInvestors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        company: '',
        equity: '',
        amount: '',
        phone: '',
        email: ''
    });

    useEffect(() => {
        const user = auth.currentUser;
        if (!user) return;

        const q = query(
            collection(db, 'equity'),
            where('uid', '==', user.uid)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setInvestors(data);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching equity data:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleAddInvestor = async (e) => {
        e.preventDefault();
        const user = auth.currentUser;
        if (!user) return;

        if (!formData.name || !formData.equity) {
            alert("Name and Equity % are required!");
            return;
        }

        try {
            await addDoc(collection(db, 'equity'), {
                uid: user.uid,
                name: formData.name,
                company: formData.company,
                equity: parseFloat(formData.equity),
                amount: parseFloat(formData.amount) || 0,
                phone: formData.phone,
                email: formData.email,
                date: serverTimestamp()
            });

            setFormData({
                name: '',
                company: '',
                equity: '',
                amount: '',
                phone: '',
                email: ''
            });
            setShowForm(false);
        } catch (error) {
            console.error("Error adding investor:", error);
            alert("Failed to add investor.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to remove this investor?")) {
            try {
                await deleteDoc(doc(db, 'equity', id));
            } catch (error) {
                console.error("Error deleting:", error);
            }
        }
    };

    // Calculations
    const totalDiluted = investors.reduce((sum, inv) => sum + (inv.equity || 0), 0);
    const retained = 100 - totalDiluted;
    const totalRaised = investors.reduce((sum, inv) => sum + (inv.amount || 0), 0);

    return (
        <div className="equity-container fade-in">
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>📊 Cap Table & Investors</h2>
                    <p style={{ opacity: 0.6 }}>Manage your startup's ownership and investor relations.</p>
                </div>
                <button className="primary-btn" onClick={() => setShowForm(true)} style={{ width: 'auto' }}>
                    + Add Investor
                </button>
            </header>

            {/* Summary / Visuals */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Visual Cap Table */}
                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '2rem', padding: '2rem' }}>
                    <div style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        background: `conic-gradient(
                            #007aff 0% ${retained}%, 
                            #ff9500 ${retained}% 100%
                        )`,
                        position: 'relative'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: '50%', left: '50%',
                            transform: 'translate(-50%, -50%)',
                            background: 'white',
                            width: '80%', height: '80%',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            fontWeight: 'bold', fontSize: '1.2rem'
                        }}>
                            {retained.toFixed(1)}%
                        </div>
                    </div>
                    <div>
                        <h4 style={{ margin: 0, marginBottom: '0.5rem' }}>Ownership Structure</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem', fontSize: '0.9rem' }}>
                            <span style={{ width: '10px', height: '10px', background: '#007aff', borderRadius: '50%' }}></span>
                            You / Founders: <strong>{retained.toFixed(1)}%</strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                            <span style={{ width: '10px', height: '10px', background: '#ff9500', borderRadius: '50%' }}></span>
                            Investors: <strong>{totalDiluted.toFixed(1)}%</strong>
                        </div>
                    </div>
                </div>

                {/* Financial Summary */}
                <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <p style={{ margin: 0, opacity: 0.6 }}>Total Capital Raised</p>
                    <h2 style={{ fontSize: '2.5rem', margin: '0.5rem 0 0 0', color: '#34c759' }}>
                        ₹{totalRaised.toLocaleString()}
                    </h2>
                    <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', opacity: 0.6 }}>
                        From {investors.length} investor{investors.length !== 1 && 's'}
                    </p>
                </div>
            </div>

            {/* Add Investor Form */}
            {showForm && (
                <div className="glass-card" style={{ marginBottom: '2rem', padding: '2rem', border: '1px solid var(--primary-color)' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Add New Investor</h3>
                    <form onSubmit={handleAddInvestor} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <input
                            className="input-field"
                            placeholder="Investor Name *"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <input
                            className="input-field"
                            placeholder="Company / VC Firm"
                            value={formData.company}
                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        />
                        <input
                            className="input-field"
                            type="number"
                            step="0.1"
                            placeholder="Equity Ownership (%) *"
                            value={formData.equity}
                            onChange={(e) => setFormData({ ...formData, equity: e.target.value })}
                            required
                        />
                        <input
                            className="input-field"
                            type="number"
                            placeholder="Investment Amount (₹)"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        />
                        <input
                            className="input-field"
                            placeholder="Phone Number"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                        <input
                            className="input-field"
                            type="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />

                        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" className="primary-btn">Save Investor</button>
                            <button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Investors List */}
            <div className="investors-list">
                <h3 style={{ marginBottom: '1rem', opacity: 0.8 }}>Shareholders</h3>
                {loading ? (
                    <p style={{ opacity: 0.6 }}>Loading cap table...</p>
                ) : investors.length === 0 ? (
                    <p style={{ opacity: 0.5, fontStyle: 'italic' }}>No outside investors yet. You own 100%!</p>
                ) : (
                    investors.map(inv => (
                        <div key={inv.id} style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '1.2rem',
                            background: 'white',
                            borderRadius: '12px',
                            marginBottom: '0.8rem',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                        }}>
                            <div>
                                <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{inv.name}</h4>
                                <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.6 }}>{inv.company || "Individual Angel"}</p>
                                <div style={{ display: 'flex', gap: '0.8rem', marginTop: '0.5rem' }}>
                                    {inv.phone && (
                                        <a href={`tel:${inv.phone}`} style={{ textDecoration: 'none', fontSize: '0.85rem', padding: '2px 8px', background: '#eee', borderRadius: '4px', color: '#333' }}>
                                            📞 Call
                                        </a>
                                    )}
                                    {inv.email && (
                                        <a href={`mailto:${inv.email}`} style={{ textDecoration: 'none', fontSize: '0.85rem', padding: '2px 8px', background: '#eee', borderRadius: '4px', color: '#333' }}>
                                            ✉️ Email
                                        </a>
                                    )}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#007aff' }}>
                                    {inv.equity}%
                                </div>
                                <div style={{ fontSize: '0.9rem', color: '#34c759' }}>
                                    ₹{inv.amount?.toLocaleString()} Invested
                                </div>
                                <button
                                    onClick={() => handleDelete(inv.id)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#ff3b30',
                                        fontSize: '0.8rem',
                                        cursor: 'pointer',
                                        opacity: 0.5,
                                        marginTop: '0.4rem'
                                    }}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default EquityTab;
