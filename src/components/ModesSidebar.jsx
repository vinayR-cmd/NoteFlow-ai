import React from 'react';
import { MODES } from '../utils/systemPrompts';
import './Sidebar.css';

export default function ModesSidebar({ currentModeId, setMode }) {
    return (
        <div className="sidebar right-sidebar" style={{ borderRight: 'none' }}>
            <div className="modes-container" style={{ marginTop: '24px' }}>
                <span className="section-label">Switch mode</span>
                {MODES.map(mode => (
                    <button 
                        key={mode.id}
                        className={`mode-btn ${currentModeId === mode.id ? 'active' : ''}`}
                        onClick={() => setMode(mode.id)}
                    >
                        <span className="mode-icon">{mode.icon}</span>
                        <div className="mode-text">
                            <span className="mode-title">{mode.title}</span>
                            <span className="mode-desc">{mode.description}</span>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}
