import React from 'react';
import { MODES } from '../utils/systemPrompts';
import './ModeHeader.css';

export default function ModeHeader({ currentModeId, isModelReady }) {
    const currentMode = MODES.find(m => m.id === currentModeId) || MODES[0];

    return (
        <div className="mode-header">
            <div className="mode-info">
                <span className="header-icon">{currentMode.icon}</span>
                <span className="header-title">{currentMode.title}</span>
            </div>
            
            <div className="model-status">
                <div className={`status-dot ${isModelReady ? 'ready' : 'loading'}`}></div>
                <span className="status-text">
                    {isModelReady ? 'AI Ready · On-device' : 'Loading model...'}
                </span>
            </div>
        </div>
    );
}
