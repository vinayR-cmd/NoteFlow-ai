import React, { useState, useEffect } from 'react';
import './LoadingScreen.css';

const HIGHLIGHTS = [
    "✍️ Write emails & documents instantly",
    "📄 Analyze documents without uploading anywhere",
    "💻 Debug and explain code privately"
];

export default function LoadingScreen({ progress }) {
    const [highlightIdx, setHighlightIdx] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setHighlightIdx(prev => (prev + 1) % HIGHLIGHTS.length);
        }, 3000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="loading-container dark">
            <div className="loading-card">
                <div className="loading-logo">
                    <h2>MindFlow AI</h2>
                </div>
                
                <h3 className="loading-title">Setting up your private AI assistant</h3>
                
                <div className="progress-section">
                    <div className="progress-bar-container">
                        <div 
                            className="progress-bar-fill" 
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                    <span className="progress-text">{Math.floor(progress)}%</span>
                </div>

                <div className="features-carousel">
                    <p className="feature-text fade-in-out" key={highlightIdx}>
                        {HIGHLIGHTS[highlightIdx]}
                    </p>
                </div>

                <p className="loading-subtext">
                    Downloading SmolLM AI (~500MB one-time) · Works offline forever after
                </p>
            </div>
        </div>
    );
}
