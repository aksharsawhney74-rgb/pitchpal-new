import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import {
    collection,
    addDoc,
    query,
    where,
    orderBy,
    onSnapshot,
    serverTimestamp,
    deleteDoc,
    doc
} from 'firebase/firestore';

function KhatabookTab() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [filter, setFilter] = useState('ALL'); // ALL, CREDIT, DEBIT

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        amount: '',
        phone: '',
        billNo: '',
        type: 'CREDIT' // CREDIT (To Receive) or DEBIT (To Pay)
    });

    useEffect(() => {
        const user = auth.currentUser;
        if (!user) return;

        const q = query(
            collection(db, 'khatabook'),
            where('uid', '==', user.uid),
            orderBy('date', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setTransactions(data);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching khatabook:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleAddEntry = async (e) => {
        e.preventDefault();
        const user = auth.currentUser;
        if (!user) return;

        if (!formData.name || !formData.amount) {
            alert("Name and Amount are required!");
            return;
        }

        try {
            await addDoc(collection(db, 'khatabook'), {
                uid: user.uid,
                name: formData.name,
                amount: parseFloat(formData.amount),
                phone: formData.phone,
                billNo: formData.billNo,
                type: formData.type,
                date: serverTimestamp()
            });

            // Reset Form
            setFormData({
                name: '',
                amount: '',
                phone: '',
                billNo: '',
                type: 'CREDIT'
            });
            setShowForm(false);
        } catch (error) {
            console.error("Error adding entry:", error);
            alert("Failed to add entry.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this entry?")) {
            try {
                await deleteDoc(doc(db, 'khatabook', id));
            } catch (error) {
                console.error("Error deleting:", error);
            }
        }
    };

    // Calculations
    const totalToReceive = transactions
        .filter(t => t.type === 'CREDIT')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

    const totalToPay = transactions
        .filter(t => t.type === 'DEBIT')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

    const netBalance = totalToReceive - totalToPay;

    // Filtering
    const displayedTransactions = filter === 'ALL'
        ? transactions
        : transactions.filter(t => t.type === filter);

    return (
        <div className="khatabook-container fade-in">
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>📒 Khatabook Ledger</h2>
                    <p style={{ opacity: 0.6 }}>Track your credits (Udhaar given) and debits (Udhaar taken).</p>
                </div>
                <button className="primary-btn" onClick={() => setShowForm(true)} style={{ width: 'auto' }}>
                    + Add Entry
                </button>
            </header>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #34c759' }}>
                    <p style={{ margin: 0, opacity: 0.6, fontSize: '0.9rem' }}>You will Give (Udhaar Diya)</p>
                    <h3 style={{ margin: '0.5rem 0 0 0', color: '#34c759', fontSize: '1.8rem' }}>₹{totalToReceive.toLocaleString()}</h3>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #ff3b30' }}>
                    <p style={{ margin: 0, opacity: 0.6, fontSize: '0.9rem' }}>You will Get (Udhaar Liya)</p>
                    <h3 style={{ margin: '0.5rem 0 0 0', color: '#ff3b30', fontSize: '1.8rem' }}>₹{totalToPay.toLocaleString()}</h3>
                </div>
                <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid #007aff' }}>
                    <p style={{ margin: 0, opacity: 0.6, fontSize: '0.9rem' }}>Net Balance</p>
                    <h3 style={{ margin: '0.5rem 0 0 0', color: netBalance >= 0 ? '#34c759' : '#ff3b30', fontSize: '1.8rem' }}>
                        {netBalance >= 0 ? '+' : ''}₹{netBalance.toLocaleString()}
                    </h3>
                </div>
            </div>

            {/* Add Entry Modal/Form Area */}
            {showForm && (
                <div className="glass-card" style={{ marginBottom: '2rem', padding: '2rem', border: '1px solid var(--primary-color)' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>New Transaction</h3>
                    <form onSubmit={handleAddEntry} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                            <label style={{
                                flex: 1,
                                padding: '1rem',
                                border: `2px solid ${formData.type === 'CREDIT' ? '#34c759' : '#ccc'}`,
                                borderRadius: '8px',
                                cursor: 'pointer',
                                textAlign: 'center',
                                background: formData.type === 'CREDIT' ? 'rgba(52, 199, 89, 0.1)' : 'transparent',
                                fontWeight: formData.type === 'CREDIT' ? 'bold' : 'normal'
                            }}>
                                <input
                                    type="radio"
                                    name="type"
                                    value="CREDIT"
                                    checked={formData.type === 'CREDIT'}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    style={{ display: 'none' }}
                                />
                                🟢 I GAVE (Credit)
                            </label>
                            <label style={{
                                flex: 1,
                                padding: '1rem',
                                border: `2px solid ${formData.type === 'DEBIT' ? '#ff3b30' : '#ccc'}`,
                                borderRadius: '8px',
                                cursor: 'pointer',
                                textAlign: 'center',
                                background: formData.type === 'DEBIT' ? 'rgba(255, 59, 48, 0.1)' : 'transparent',
                                fontWeight: formData.type === 'DEBIT' ? 'bold' : 'normal'
                            }}>
                                <input
                                    type="radio"
                                    name="type"
                                    value="DEBIT"
                                    checked={formData.type === 'DEBIT'}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    style={{ display: 'none' }}
                                />
                                🔴 I TOOK (Debit)
                            </label>
                        </div>

                        <input
                            className="input-field"
                            placeholder="Person/Business Name *"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <input
                            className="input-field"
                            type="number"
                            placeholder="Amount (₹) *"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            required
                        />
                        <input
                            className="input-field"
                            placeholder="Phone Number (Optional)"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                        <input
                            className="input-field"
                            placeholder="Bill/Invoice No. (Optional)"
                            value={formData.billNo}
                            onChange={(e) => setFormData({ ...formData, billNo: e.target.value })}
                        />

                        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" className="primary-btn">Save Entry</button>
                            <button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* List Header & Filters */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid rgba(0,0,0,0.1)', paddingBottom: '1rem' }}>
                <button
                    style={{ opacity: filter === 'ALL' ? 1 : 0.5, fontWeight: filter === 'ALL' ? 'bold' : 'normal', background: 'none', border: 'none', cursor: 'pointer' }}
                    onClick={() => setFilter('ALL')}
                >
                    All Transactions
                </button>
                <button
                    style={{ color: '#34c759', opacity: filter === 'CREDIT' ? 1 : 0.5, fontWeight: filter === 'CREDIT' ? 'bold' : 'normal', background: 'none', border: 'none', cursor: 'pointer' }}
                    onClick={() => setFilter('CREDIT')}
                >
                    To Receive
                </button>
                <button
                    style={{ color: '#ff3b30', opacity: filter === 'DEBIT' ? 1 : 0.5, fontWeight: filter === 'DEBIT' ? 'bold' : 'normal', background: 'none', border: 'none', cursor: 'pointer' }}
                    onClick={() => setFilter('DEBIT')}
                >
                    To Pay
                </button>
            </div>

            {/* Transactions List */}
            <div className="transactions-list">
                {loading ? (
                    <p style={{ textAlign: 'center', padding: '2rem', opacity: 0.6 }}>Loading ledger...</p>
                ) : displayedTransactions.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.5 }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📒</div>
                        <p>No transactions found. Adding your first entry!</p>
                    </div>
                ) : (
                    displayedTransactions.map(t => (
                        <div key={t.id} style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '1rem',
                            background: 'white',
                            borderRadius: '12px',
                            marginBottom: '0.8rem',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                            borderLeft: `5px solid ${t.type === 'CREDIT' ? '#34c759' : '#ff3b30'}`
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: t.type === 'CREDIT' ? 'rgba(52, 199, 89, 0.1)' : 'rgba(255, 59, 48, 0.1)',
                                    color: t.type === 'CREDIT' ? '#34c759' : '#ff3b30',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem'
                                }}>
                                    {t.type === 'CREDIT' ? '⬇️' : '⬆️'}
                                </div>
                                <div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{t.name}</h4>
                                    <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.6 }}>
                                        {t.phone && `📞 ${t.phone} • `}
                                        {t.date?.toDate ? t.date.toDate().toLocaleDateString() : 'Just now'}
                                        {t.billNo && ` • Bill #${t.billNo}`}
                                    </p>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <h4 style={{ margin: 0, fontSize: '1.2rem', color: t.type === 'CREDIT' ? '#34c759' : '#ff3b30' }}>
                                    ₹{t.amount?.toLocaleString()}
                                </h4>
                                <button
                                    onClick={() => handleDelete(t.id)}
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

export default KhatabookTab;
