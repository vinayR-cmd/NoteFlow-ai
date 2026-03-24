import React, { useState, useEffect } from 'react';
import { Lock, Sparkles, Wand2 } from 'lucide-react';
import './AiPanel.css';

export default function AiPanel({ note, saveNote, summarize, getTags }) {
    const [summary, setSummary] = useState('');
    const [tags, setTags] = useState([]);
    const [isThinking, setIsThinking] = useState(false);
    const [tip, setTip] = useState("Keep writing! A good note has clear structure and formatting.");

    useEffect(() => {
        if (!note) {
            setSummary('');
            setTags([]);
            return;
        }

        // Load existing AI metadata if available
        setSummary(note.summary || '');
        setTags(note.tags || []);
        
        const content = note.content || '';
        const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

        if (wordCount < 80) return;

        // Debounce summary trigger
        const timer = setTimeout(async () => {
            // Avoid re-running if summary / content is relatively unchanged
            // Realistically we'd check if the content changed substantially
            setIsThinking(true);
            try {
                const newSummary = await summarize(content);
                const newTags = await getTags(content);
                
                setSummary(newSummary);
                setTags(newTags);

                // Tips based on length
                if (wordCount > 200) {
                    setTip("Great detail! Consider using the 'Shorten' tool if you need a brief executive summary.");
                } else {
                    setTip("Consider using 'Expand' to add more context and examples to your thoughts.");
                }

                // Save to note context
                saveNote({
                    ...note,
                    summary: newSummary,
                    tags: newTags
                });

            } catch (e) {
                console.error("AI Summarization failed", e);
            } finally {
                setIsThinking(false);
            }
        }, 1500);

        return () => clearTimeout(timer);
    }, [note?.content, note?.id]); // Note: depends on content to trigger after typing stops

    if (!note) return <div className="ai-panel empty"></div>;

    return (
        <div className="ai-panel">
            <div className="ai-section">
                <h3 className="section-title">
                    <Sparkles size={14} className="section-icon" />
                    AI SUMMARY
                </h3>
                {isThinking ? (
                    <p className="ai-thinking">AI thinking...</p>
                ) : (
                    <p className="ai-summary-text">
                        {summary || "Start writing to see AI summary... (requires >80 words)"}
                    </p>
                )}
            </div>

            <div className="ai-section">
                <h3 className="section-title">
                    <Wand2 size={14} className="section-icon" />
                    SMART TAGS
                </h3>
                <div className="tags-container">
                    {tags.length > 0 ? (
                        tags.map((tag, i) => (
                            <span key={i} className="smart-tag">{tag}</span>
                        ))
                    ) : (
                        <p className="no-tags-text">No tags generated yet</p>
                    )}
                </div>
            </div>

            <div className="ai-section">
                <h3 className="section-title">WRITING ASSIST</h3>
                <div className="writing-tip">
                    <p>{tip}</p>
                </div>
            </div>

            <div className="flex-spacer"></div>

            <div className="privacy-badge">
                <Lock size={14} />
                <p>All AI runs on your device. Zero data leaves your browser.</p>
            </div>
        </div>
    );
}
