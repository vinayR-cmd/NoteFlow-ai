import React, { useState, useEffect, useCallback } from 'react';
import { Maximize2, Minimize2, CheckCircle, Mic, Loader2 } from 'lucide-react';
import './Editor.css';

export default function Editor({ note, saveNote, improve, transcribe }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isAiProcessing, setIsAiProcessing] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    
    // Sync local state when note changes
    useEffect(() => {
        if (note) {
            setTitle(note.title || '');
            setContent(note.content || '');
        }
    }, [note?.id]);

    // Handle debounced auto-save
    useEffect(() => {
        if (!note) return;
        
        // Skip if content matches exactly what is in the note (just loaded)
        if (title === (note.title || '') && content === (note.content || '')) return;

        setIsSaving(true);
        const timer = setTimeout(() => {
            saveNote({
                ...note,
                title,
                content
            });
            setTimeout(() => setIsSaving(false), 500); // Keep indicator briefly
        }, 1500);

        return () => clearTimeout(timer);
    }, [title, content, saveNote, note]);

    const handleAiAction = async (action) => {
        if (!content) return;
        setIsAiProcessing(true);
        try {
            const newText = await improve(content, action);
            setContent(newText);
            // Immediately save
            saveNote({ ...note, title, content: newText });
        } catch (e) {
            console.error("AI Action Failed", e);
        } finally {
            setIsAiProcessing(false);
        }
    };

    const handleVoiceInput = async () => {
        if (isRecording) {
            // Stop recording logic (simulation)
            setIsRecording(false);
            setIsAiProcessing(true);
            try {
                // Simulating passing an audio blob to transcribe
                const transcription = await transcribe(new Blob());
                const newContent = content + transcription;
                setContent(newContent);
                saveNote({ ...note, title, content: newContent });
            } catch (e) {
                console.error("Transcription Failed", e);
            } finally {
                setIsAiProcessing(false);
            }
        } else {
            // Request permissions and start
            try {
                await navigator.mediaDevices.getUserMedia({ audio: true });
                setIsRecording(true);
            } catch (err) {
                alert("Microphone permission denied.");
            }
        }
    };

    if (!note) {
        return (
            <div className="editor-empty-state">
                <p>Select a note or press Cmd+K to create one</p>
            </div>
        );
    }

    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

    return (
        <div className="editor-container">
            <div className="editor-header">
                <input 
                    type="text"
                    className="editor-title-input"
                    placeholder="Note Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                
                <div className="editor-toolbar">
                    <button 
                        className="toolbar-btn" 
                        disabled={isAiProcessing || !content} 
                        onClick={() => handleAiAction('expand')}
                    >
                        <Maximize2 size={14} /> Expand
                    </button>
                    <button 
                        className="toolbar-btn" 
                        disabled={isAiProcessing || !content} 
                        onClick={() => handleAiAction('shorten')}
                    >
                        <Minimize2 size={14} /> Shorten
                    </button>
                    <button 
                        className="toolbar-btn" 
                        disabled={isAiProcessing || !content} 
                        onClick={() => handleAiAction('grammar')}
                    >
                        <CheckCircle size={14} /> Fix Grammar
                    </button>
                    <button 
                        className={`toolbar-btn mic-btn ${isRecording ? 'recording' : ''}`} 
                        disabled={isAiProcessing}
                        onClick={handleVoiceInput}
                    >
                        <Mic size={14} /> {isRecording ? 'Recording...' : 'Voice Input'}
                    </button>

                    {isAiProcessing && <Loader2 className="spinner" size={16} />}
                </div>
            </div>

            <textarea 
                className="editor-textarea"
                placeholder="Start writing..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
            />

            <div className="editor-footer">
                <span className="word-count">{wordCount} words</span>
                <span className={`save-indicator ${isSaving ? 'visible' : ''}`}>Saving...</span>
            </div>
        </div>
    );
}
