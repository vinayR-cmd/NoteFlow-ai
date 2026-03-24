import { useState, useCallback, useEffect } from 'react';

const CHAT_KEY_PREFIX = 'mindflow_chat_';

export function useChat() {
    const [sessions, setSessions] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(null);

    useEffect(() => {
        // Load all chats from localStorage on mount
        const loaded = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(CHAT_KEY_PREFIX)) {
                try {
                    const session = JSON.parse(localStorage.getItem(key));
                    loaded.push(session);
                } catch (e) {
                    console.error("Failed to parse chat session", e);
                }
            }
        }
        loaded.sort((a, b) => b.updatedAt - a.updatedAt);
        // Keep only last 10
        const recent = loaded.slice(0, 10);
        setSessions(recent);
        
        if (recent.length > 0 && !currentSessionId) {
            setCurrentSessionId(recent[0].id);
        }
    }, []);

    const saveSession = useCallback((session) => {
        const updated = { ...session, updatedAt: Date.now() };
        localStorage.setItem(`${CHAT_KEY_PREFIX}${updated.id}`, JSON.stringify(updated));
        
        setSessions(prev => {
            const idx = prev.findIndex(s => s.id === updated.id);
            let next = [...prev];
            if (idx >= 0) {
                next[idx] = updated;
            } else {
                next.unshift(updated);
            }
            next.sort((a, b) => b.updatedAt - a.updatedAt);
            return next.slice(0, 10);
        });
        
        return updated;
    }, []);

    const createSession = useCallback((mode = 'writing') => {
        const newSession = {
            id: Date.now().toString(),
            mode,
            title: 'New Chat',
            messages: [],
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        saveSession(newSession);
        setCurrentSessionId(newSession.id);
        return newSession;
    }, [saveSession]);

    const currentSession = sessions.find(s => s.id === currentSessionId) || null;

    const addMessage = useCallback((role, content) => {
        setSessions(prev => {
            const current = prev.find(s => s.id === currentSessionId);
            if (!current) return prev;
            
            const newMessage = { id: Date.now().toString(), role, content, timestamp: Date.now() };
            let updatedSession = { 
                ...current, 
                messages: [...current.messages, newMessage] 
            };

            // Auto-generate title from first user message
            if (role === 'user' && updatedSession.messages.filter(m => m.role === 'user').length === 1) {
                updatedSession.title = content.substring(0, 40) + (content.length > 40 ? '...' : '');
            }

            const finalSession = { ...updatedSession, updatedAt: Date.now() };
            localStorage.setItem(`${CHAT_KEY_PREFIX}${finalSession.id}`, JSON.stringify(finalSession));

            const nextSessions = [...prev];
            const sessionIdx = nextSessions.findIndex(s => s.id === currentSessionId);
            if (sessionIdx >= 0) {
                nextSessions[sessionIdx] = finalSession;
            }
            return nextSessions;
        });
    }, [currentSessionId]);

    // Used for streaming updates to the last AI message
    const updateLastMessage = useCallback((contentOrUpdater) => {
        setSessions(prev => {
            const current = prev.find(s => s.id === currentSessionId);
            if (!current || current.messages.length === 0) return prev;
            
            const messages = [...current.messages];
            const lastIndex = messages.length - 1;
            
            if (messages[lastIndex].role === 'assistant') {
                const newContent = typeof contentOrUpdater === 'function' 
                    ? contentOrUpdater(messages[lastIndex].content) 
                    : contentOrUpdater;
                
                messages[lastIndex] = { ...messages[lastIndex], content: newContent };
                
                const updatedSession = { ...current, messages, updatedAt: Date.now() };
                localStorage.setItem(`${CHAT_KEY_PREFIX}${updatedSession.id}`, JSON.stringify(updatedSession));
                
                const nextSessions = [...prev];
                const sessionIdx = nextSessions.findIndex(s => s.id === currentSessionId);
                nextSessions[sessionIdx] = updatedSession;
                return nextSessions;
            }
            return prev;
        });
    }, [currentSessionId]);

    const deleteSession = useCallback((id) => {
        localStorage.removeItem(`${CHAT_KEY_PREFIX}${id}`);
        setSessions(prev => prev.filter(s => s.id !== id));
        setCurrentSessionId(prevId => prevId === id ? null : prevId);
    }, []);

    const setMode = useCallback((modeId) => {
        if (!currentSession) return;
        if (currentSession.messages.length === 0) {
            saveSession({ ...currentSession, mode: modeId });
        } else {
            createSession(modeId);
        }
    }, [currentSession, createSession, saveSession]);

    return {
        sessions,
        currentSession,
        setCurrentSessionId,
        createSession,
        addMessage,
        updateLastMessage,
        setMode,
        deleteSession
    };
}
