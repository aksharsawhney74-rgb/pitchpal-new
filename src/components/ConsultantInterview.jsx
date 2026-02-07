import React, { useState } from 'react';
import { indianStatesAndDistricts } from '../data/indian_states_districts';

export default function ConsultantInterview({ onSubmit }) {
    const [formData, setFormData] = useState({
        idea: '',
        location: '',
        profession: '',
        isTechnical: 'Non-Technical'
    });

    // Local state for dropdowns
    const [selectedState, setSelectedState] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('');

    const handleStateChange = (e) => {
        const newState = e.target.value;
        setSelectedState(newState);
        setSelectedDistrict(''); // Reset district
        // Update formData for compatibility just in case, though we'll sync fully on submit
        setFormData({ ...formData, location: `${newState}` });
    };

    const handleDistrictChange = (e) => {
        const newDistrict = e.target.value;
        setSelectedDistrict(newDistrict);
        setFormData({ ...formData, location: `${newDistrict}, ${selectedState}` });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Ensure final location is composite
        const finalLocation = selectedDistrict ? `${selectedDistrict}, ${selectedState}` : selectedState;
        onSubmit({ ...formData, location: finalLocation });
    };

    return (
        <div className="glass-card fade-in">
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h1>The Interview</h1>
                <p>Before we build, we must understand.</p>
            </div>

            <form onSubmit={handleSubmit}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>1. The Idea</label>
                <textarea
                    rows="3"
                    placeholder="What is your core startup idea?"
                    value={formData.idea}
                    onChange={(e) => setFormData({ ...formData, idea: e.target.value })}
                    required
                />

                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>2. The Location</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <select
                        value={selectedState}
                        onChange={handleStateChange}
                        required
                        style={{ width: '50%' }}
                    >
                        <option value="" disabled>Select State</option>
                        {Object.keys(indianStatesAndDistricts).sort().map(state => (
                            <option key={state} value={state}>{state}</option>
                        ))}
                    </select>

                    <select
                        value={selectedDistrict}
                        onChange={handleDistrictChange}
                        required
                        disabled={!selectedState}
                        style={{ width: '50%', opacity: !selectedState ? 0.6 : 1 }}
                    >
                        <option value="" disabled>Select District</option>
                        {selectedState && indianStatesAndDistricts[selectedState].sort().map(district => (
                            <option key={district} value={district}>{district}</option>
                        ))}
                    </select>
                </div>

                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>3. The Profession</label>
                <select
                    value={formData.profession}
                    onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                >
                    <option value="" disabled>Select your occupation...</option>
                    <option value="Student">Student</option>
                    <option value="Working Professional">Working Professional</option>
                    <option value="Business Owner">Business Owner</option>
                </select>

                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>4. The Tech Check</label>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <button
                        type="button"
                        className={formData.isTechnical === 'Technical' ? '' : 'secondary'}
                        onClick={() => setFormData({ ...formData, isTechnical: 'Technical' })}
                    >
                        Technical
                    </button>
                    <button
                        type="button"
                        className={formData.isTechnical === 'Non-Technical' ? '' : 'secondary'}
                        onClick={() => setFormData({ ...formData, isTechnical: 'Non-Technical' })}
                    >
                        Non-Technical
                    </button>
                </div>

                <button type="submit">Generate Blueprint</button>
            </form>
        </div>
    );
}
