import React from 'react';
import { Lock, Plus, MessageSquare } from 'lucide-react';
import { MODES } from '../utils/systemPrompts';
import './Sidebar.css';

export default function Sidebar({ 
    sessions, 
    currentSessionId, 
    setCurrentSessionId, 
    createChat,
    currentModeId,
    setMode
}) {
    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <div className="app-branding">
                    <h2>MindFlow AI</h2>
                    <span className="privacy-badge">100% Private</span>
                </div>
            </div>

            <div className="modes-container">
                <span className="section-label">AI MODES</span>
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

            <button className="new-chat-btn" onClick={() => createChat()}>
                <Plus size={16} /> New Chat
            </button>

            <div className="history-container">
                <span className="section-label">RECENT CHATS</span>
                <div className="chats-list">
                    {sessions.map(session => (
                        <button 
                            key={session.id}
                            className={`chat-item-btn ${currentSessionId === session.id ? 'active' : ''}`}
                            onClick={() => setCurrentSessionId(session.id)}
                        >
                            <MessageSquare size={14} className="chat-icon"/>
                            <span className="chat-title">{session.title}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="sidebar-footer">
                <Lock size={12} />
                <p>Your data never leaves this device.<br/>No servers. No tracking.</p>
            </div>
        </div>
    );
}
