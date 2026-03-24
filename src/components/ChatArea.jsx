import React, { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import InputBar from './InputBar';
import QuickChips from './QuickChips';
import { getSystemPrompt, MODES } from '../utils/systemPrompts';
import './ChatArea.css';

export default function ChatArea({ 
    session, 
    addMessage, 
    updateLastMessage,
    useAIProps,
    useDocumentProps,
    useRecordingProps
}) {
    const { generate, transcribe } = useAIProps;
    const { documentContext, fileName, handleFileUpload, clearDocument } = useDocumentProps;
    const { isRecording, startRecording, stopRecording } = useRecordingProps;
    
    const [inputVal, setInputVal] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    
    const messagesEndRef = useRef(null);
    const stopFlagRef = useRef(false);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [session?.messages, isGenerating]);

    const handleSubmit = async (textOverride = null) => {
        const textToSubmit = textOverride || inputVal;
        if (!textToSubmit.trim() && !documentContext) return;

        setInputVal('');
        stopFlagRef.current = false;
        
        // Add User Message
        addMessage('user', textToSubmit);
        setIsGenerating(true);

        try {
            // Build Context
            const systemPrompt = getSystemPrompt(session?.mode || 'writing');
            const messages = [
                { role: 'system', content: systemPrompt }
            ];
            
            if (documentContext) {
                // Truncate document context to avoid breaking SmolLM2's 2048 token limit
                const truncatedContext = documentContext.length > 5000 ? documentContext.substring(0, 5000) + '... (truncated)' : documentContext;
                messages.push({ role: 'user', content: `Here is a document I uploaded:\n${truncatedContext}` });
                messages.push({ role: 'assistant', content: 'I have read the document. How can I help you with it?' });
            }
            messages.push({ role: 'user', content: textToSubmit });

            // Add empty AI message
            addMessage('assistant', '');
            
            await generate(messages, (token) => {
                if (stopFlagRef.current) return;
                updateLastMessage(prev => prev + token);
            });
        } catch (error) {
            console.error(error);
            updateLastMessage("⚠️ *Sorry, I encountered an internal error while processing that. Your document may be too large, or the worker disconnected.*");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleQuickChip = (chip) => {
        if (chip.action === 'START_RECORDING') {
            toggleRecording();
        } else if (chip.prompt) {
            // Some prompts are prefixes, some are direct commands.
            // If it ends with a colon or space, we input it. Else we just send it.
            if (chip.prompt.endsWith(': ') || chip.prompt.endsWith(':\n\n')) {
                setInputVal(chip.prompt);
            } else {
                handleSubmit(chip.prompt);
            }
        }
    };

    const handleRegenerate = async () => {
        if (!session || session.messages.length < 2) return;
        const lastUserMsg = [...session.messages].reverse().find(m => m.role === 'user');
        if (lastUserMsg) {
            setIsGenerating(true);
            stopFlagRef.current = false;
            
            // Clear the last assistant message
            updateLastMessage('');
            
            const systemPrompt = getSystemPrompt(session.mode || 'writing');
            const messages = [
                { role: 'system', content: systemPrompt }
            ];
            
            if (documentContext) {
                const truncatedContext = documentContext.length > 5000 ? documentContext.substring(0, 5000) + '... (truncated)' : documentContext;
                messages.push({ role: 'user', content: `Here is a document I uploaded:\n${truncatedContext}` });
                messages.push({ role: 'assistant', content: 'I have read the document. How can I help you with it?' });
            }
            messages.push({ role: 'user', content: lastUserMsg.content });

            try {
                await generate(messages, (token) => {
                    if (stopFlagRef.current) return;
                    updateLastMessage(prev => prev + token);
                });
            } catch (error) {
                console.error(error);
                updateLastMessage("⚠️ *Sorry, I encountered an internal error while regenerating that. Your document may be too large, or the worker disconnected.*");
            } finally {
                setIsGenerating(false);
            }
        }
    };

    const toggleRecording = async () => {
        if (isRecording) {
            const blob = await stopRecording();
            if (blob) {
                addMessage('user', '🎙️ [Audio Recording]');
                setIsGenerating(true);
                const transcript = await transcribe(blob);
                setIsGenerating(false);
                addMessage('assistant', `Transcription:\n${transcript}\n\nI can summarize this or extract action items if you like.`);
            }
        } else {
            await startRecording();
        }
    };

    const interceptFileUpload = async (file) => {
        if (!file) return;
        if (file.type.startsWith('audio/') || file.name.match(/\.(mp3|wav|m4a|ogg|flac|aac)$/i)) {
            addMessage('user', `🎙️ [Audio Upload: ${file.name}]`);
            setIsGenerating(true);
            const transcript = await transcribe(file);
            setIsGenerating(false);
            addMessage('assistant', `Transcription:\n${transcript}\n\nI can summarize this or extract action items if you like.`);
        } else {
            handleFileUpload(file);
        }
    };

    return (
        <div className="chat-area">
            <div className="messages-container">
                {documentContext && (
                    <div className="system-notice">
                        📄 Document loaded: {fileName}
                    </div>
                )}
                
                {session?.messages.length === 0 ? (() => {
                    const currentMode = MODES.find(m => m.id === session?.mode) || MODES[0];
                    return (
                        <div className="empty-chat-state">
                            <h2 className="empty-mode-name">{currentMode.title}</h2>
                            <p className="empty-mode-desc">{currentMode.description}</p>
                        </div>
                    );
                })() : (
                    session?.messages.map((msg, index) => {
                        const isLastAi = msg.role === 'assistant' && index === session.messages.length - 1;
                        return (
                            <MessageBubble 
                                key={msg.id || index}
                                message={msg}
                                isGenerating={isGenerating}
                                isLastAi={isLastAi}
                                onRegenerate={handleRegenerate}
                            />
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="input-section">
                {session?.messages.length === 0 && (
                    <QuickChips modeId={session?.mode} onSelectChip={handleQuickChip} />
                )}
                <InputBar 
                    inputVal={inputVal}
                    setInputVal={setInputVal}
                    onSubmit={() => handleSubmit()}
                    isGenerating={isGenerating}
                    onStopGenerating={() => { stopFlagRef.current = true; setIsGenerating(false); }}
                    fileName={fileName}
                    onFileUpload={interceptFileUpload}
                    onClearFile={clearDocument}
                    isRecording={isRecording}
                    onToggleRecording={toggleRecording}
                />
            </div>
        </div>
    );
}
