import { useState, useEffect, useCallback } from 'react';

const NOTE_KEY_PREFIX = 'noteflow_note_';

export function useNotes() {
    const [notes, setNotes] = useState([]);
    const [currentNote, setCurrentNote] = useState(null);

    // Load all notes on mount
    useEffect(() => {
        const loadedNotes = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(NOTE_KEY_PREFIX)) {
                try {
                    const noteStr = localStorage.getItem(key);
                    if (noteStr) {
                        loadedNotes.push(JSON.parse(noteStr));
                    }
                } catch (e) {
                    console.error("Error parsing note from localStorage", e);
                }
            }
        }
        loadedNotes.sort((a, b) => b.updatedAt - a.updatedAt);
        setNotes(loadedNotes);
    }, []);

    const saveNote = useCallback((note) => {
        const updatedNote = { ...note, updatedAt: Date.now() };
        
        // Auto-generate title if missing
        if (!updatedNote.title.trim()) {
            const lines = updatedNote.content.split('\n');
            const firstLine = lines.find(line => line.trim().length > 0);
            updatedNote.title = firstLine ? firstLine.trim().substring(0, 50) : 'Untitled Note';
        }

        localStorage.setItem(`${NOTE_KEY_PREFIX}${updatedNote.id}`, JSON.stringify(updatedNote));
        
        setNotes(prevNotes => {
            const existingIdx = prevNotes.findIndex(n => n.id === updatedNote.id);
            let newNotes;
            if (existingIdx >= 0) {
                newNotes = [...prevNotes];
                newNotes[existingIdx] = updatedNote;
            } else {
                newNotes = [updatedNote, ...prevNotes];
            }
            newNotes.sort((a, b) => b.updatedAt - a.updatedAt);
            return newNotes;
        });

        setCurrentNote(prev => prev && prev.id === updatedNote.id ? updatedNote : prev);
        return updatedNote;
    }, []);

    const createNote = useCallback(() => {
        const newNote = {
            id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
            title: '',
            content: '',
            summary: '',
            tags: [],
            updatedAt: Date.now()
        };
        const saved = saveNote(newNote);
        setCurrentNote(saved);
        return saved;
    }, [saveNote]);

    const deleteNote = useCallback((id) => {
        localStorage.removeItem(`${NOTE_KEY_PREFIX}${id}`);
        setNotes(prevNotes => prevNotes.filter(n => n.id !== id));
        setCurrentNote(prev => prev && prev.id === id ? null : prev);
    }, []);

    return {
        notes,
        currentNote,
        setCurrentNote,
        saveNote,
        createNote,
        deleteNote
    };
}
