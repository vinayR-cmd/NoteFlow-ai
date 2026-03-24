import React, { useRef } from 'react';
import { Paperclip, Mic, Send, Square, X } from 'lucide-react';
import './InputBar.css';

export default function InputBar({
    inputVal,
    setInputVal,
    onSubmit,
    isGenerating,
    onStopGenerating,
    fileName,
    onFileUpload,
    onClearFile,
    isRecording,
    onToggleRecording
}) {
    const fileInputRef = useRef(null);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSubmit();
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            onFileUpload(file);
        }
        // Reset so same file can be selected again if cleared
        e.target.value = '';
    };

    return (
        <div className="input-bar-container">
            {fileName && (
                <div className="file-pill">
                    📄 {fileName}
                    <button className="clear-file-btn" onClick={onClearFile}>
                        <X size={12} />
                    </button>
                </div>
            )}

            <div className="input-box">
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                    accept=".pdf,.txt,.csv,.js,.jsx,.ts,.tsx,.py,.java,.cpp,.go,.rs,.html,.css,.md,.docx,audio/*,.mp3,.wav,.m4a"
                />
                
                <button 
                    className="action-btn file-btn" 
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload file"
                    disabled={isGenerating}
                >
                    <Paperclip size={18} />
                </button>

                <textarea
                    className="chat-textarea"
                    placeholder="Ask MindFlow AI anything..."
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isGenerating}
                    rows={1}
                />

                <button 
                    className={`action-btn mic-btn ${isRecording ? 'recording' : ''}`}
                    onClick={onToggleRecording}
                    title="Toggle voice recording"
                    disabled={isGenerating}
                >
                    {isRecording ? <Square size={16} fill="currentColor"/> : <Mic size={18} />}
                </button>

                {isGenerating ? (
                    <button className="action-btn send-btn stop" onClick={onStopGenerating}>
                        <Square size={16} fill="currentColor" />
                    </button>
                ) : (
                    <button 
                        className="action-btn send-btn" 
                        onClick={onSubmit}
                        disabled={!inputVal.trim() && !fileName}
                    >
                        <Send size={18} />
                    </button>
                )}
            </div>
        </div>
    );
}
