import React from 'react';
import { Lock, Plus, MessageSquare, Trash2 } from 'lucide-react';
import './Sidebar.css';

export default function HistorySidebar({ 
    sessions, 
    currentSessionId, 
    setCurrentSessionId, 
    createChat,
    deleteChat
}) {
    return (
        <div className="sidebar left-sidebar" style={{ borderRight: 'none' }}>
            <div className="sidebar-header">
                <div className="app-branding">
                    <h2>MindFlow AI</h2>
                </div>
            </div>

            <button className="new-chat-btn" onClick={() => createChat()}>
                <Plus size={16} className="plus-icon" /> New Chat
            </button>

            <div className="history-container">
                <span className="section-label">RECENT CHATS</span>
                <div className="chats-list">
                    {sessions.map(session => (
                        <div key={session.id} className={`chat-item-wrapper ${currentSessionId === session.id ? 'active' : ''}`}>
                            <button 
                                className="chat-item-btn"
                                onClick={() => setCurrentSessionId(session.id)}
                            >
                                <MessageSquare size={13} className="chat-icon"/>
                                <span className="chat-title">
                                    {session.title.length > 28 ? session.title.slice(0, 28) + '...' : session.title}
                                </span>
                            </button>
                            <button 
                                className="delete-chat-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteChat(session.id);
                                }}
                                title="Delete Chat"
                            >
                                <Trash2 size={12} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
