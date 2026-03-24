import { useState, useCallback } from 'react';
import { parseFile } from '../utils/fileParser';

export function useDocument() {
    const [documentContext, setDocumentContext] = useState('');
    const [fileName, setFileName] = useState('');
    const [isParsing, setIsParsing] = useState(false);

    const handleFileUpload = useCallback(async (file) => {
        if (!file) return false;
        
        setIsParsing(true);
        try {
            const text = await parseFile(file);
            setDocumentContext(text);
            setFileName(file.name);
            return true;
        } catch (error) {
            console.error("Failed to parse document", error);
            alert("Could not read this file. Ensure it's a supported format.");
            return false;
        } finally {
            setIsParsing(false);
        }
    }, []);

    const clearDocument = useCallback(() => {
        setDocumentContext('');
        setFileName('');
    }, []);

    return {
        documentContext,
        fileName,
        isParsing,
        handleFileUpload,
        clearDocument
    };
}
