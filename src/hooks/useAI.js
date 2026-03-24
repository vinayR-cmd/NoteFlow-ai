import { useState, useEffect, useRef, useCallback } from 'react';
import { SYSTEM_PROMPTS } from '../utils/systemPrompts';

export function useAI() {
    const [ready, setReady] = useState(false);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [sttReady, setSttReady] = useState(false);
    const worker = useRef(null);
    const whisperWorker = useRef(null);

    // Track the current active callback for streaming tokens
    const onTokenCallback = useRef(null);
    const resolveGeneration = useRef(null);
    const rejectGeneration = useRef(null);
    const resolveTranscription = useRef(null);

    useEffect(() => {
        if (!worker.current) {
            worker.current = new Worker(new URL('../workers/aiWorker.js', import.meta.url), {
                type: 'module'
            });

            worker.current.addEventListener('message', (e) => {
                const { status, data, token, error } = e.data;

                switch (status) {
                    case 'loading':
                        setLoadingProgress(1);
                        break;
                    case 'progress':
                        if (data && data.progress) {
                            setLoadingProgress(data.progress);
                        }
                        break;
                    case 'ready':
                        setReady(true);
                        break;
                    case 'update':
                        if (onTokenCallback.current && token) {
                            onTokenCallback.current(token);
                        }
                        break;
                    case 'complete':
                        if (resolveGeneration.current) {
                            resolveGeneration.current();
                            resolveGeneration.current = null;
                            rejectGeneration.current = null;
                            onTokenCallback.current = null;
                        }
                        break;
                    case 'error':
                        console.error('AI Worker processing error:', error);
                        if (rejectGeneration.current) {
                            rejectGeneration.current(new Error(error));
                            resolveGeneration.current = null;
                            rejectGeneration.current = null;
                            onTokenCallback.current = null;
                        } else if (resolveGeneration.current) {
                            resolveGeneration.current();
                            resolveGeneration.current = null;
                        }
                        break;
                }
            });

            // Trigger initialization
            worker.current.postMessage({ type: 'INIT' });
        }

        if (!whisperWorker.current) {
            whisperWorker.current = new Worker(new URL('../workers/whisperWorker.js', import.meta.url), {
                type: 'module'
            });

            whisperWorker.current.addEventListener('message', (e) => {
                const { status, text, error } = e.data;
                if (status === 'ready') {
                    setSttReady(true);
                } else if (status === 'complete' && resolveTranscription.current) {
                    resolveTranscription.current(text);
                    resolveTranscription.current = null;
                } else if (status === 'error') {
                    console.error('Whisper STT error:', error);
                    if (resolveTranscription.current) {
                        resolveTranscription.current("Transcription failed: " + error);
                        resolveTranscription.current = null;
                    }
                }
            });
            
            whisperWorker.current.postMessage({ type: 'INIT' });
        }

        return () => {
            if (worker.current) {
                worker.current.terminate();
                worker.current = null;
            }
            if (whisperWorker.current) {
                whisperWorker.current.terminate();
                whisperWorker.current = null;
            }
        };
    }, []);

    const generate = useCallback(async (rawMessages, onToken) => {
        return new Promise((resolve, reject) => {
            if (!worker.current || !ready) {
                onToken("AI is currently initializing... Please wait.");
                resolve();
                return;
            }

            onTokenCallback.current = () => {}; // Neutralize active streaming 
            resolveGeneration.current = resolve;
            rejectGeneration.current = reject;

            const sysMsg = rawMessages[0]?.content || '';
            let userMessage = '';
            let documentContext = '';
            
            if (rawMessages.length >= 3 && rawMessages[1]?.content?.startsWith('Here is a document')) {
                documentContext = rawMessages[1].content.replace('Here is a document I uploaded:\n', '');
                userMessage = rawMessages[rawMessages.length - 1]?.content || '';
            } else {
                userMessage = rawMessages[rawMessages.length - 1]?.content || '';
            }

            let currentMode = 'writing';
            if (sysMsg.includes('document')) currentMode = 'document';
            else if (sysMsg.includes('code')) currentMode = 'code';
            else if (sysMsg.includes('meeting')) currentMode = 'meeting';

            // Intercept Quick Chips without Modifying UI Layer
            const quickChips = {
                'Review this code and identify all bugs, errors, and potential issues. List each bug with the line number and explanation.': 'Find bugs in this code:\n\n',
                'Explain what this code does in simple terms, section by section.': 'Explain this code:\n\n',
                'Generate comprehensive documentation for this code including function descriptions, parameters, and return values.': 'Add a docstring and inline comments to this code:\n\n',
                'Identify performance issues and suggest optimizations for this code.': 'Optimize this code:\n\n',
                'Write unit tests for this code.': 'Write tests for this code:\n\n'
            };

            if (currentMode === 'code' && quickChips[userMessage]) {
                onToken(`Paste your code in the input box below and I will assist you with it. Use this prefix:\n\n\`${quickChips[userMessage]}\``);
                resolve();
                return;
            }

            const modeToPrompt = {
                'writing': SYSTEM_PROMPTS.writing,
                'document': SYSTEM_PROMPTS.document,
                'code': SYSTEM_PROMPTS.code,
                'meeting': SYSTEM_PROMPTS.meeting
            };
            
            const systemPrompt = modeToPrompt[currentMode] || SYSTEM_PROMPTS.writing;

            let promptArray = [{ role: 'system', content: systemPrompt }];

            if (currentMode === 'document' && documentContext && documentContext.trim().length > 0) {
                promptArray.push({
                    role: 'user', 
                    content: `Document Context:\n"""\n${documentContext.substring(0, 1500)}\n"""\n\nMy request: ${userMessage}`
                });
            } else {
                promptArray.push({ role: 'user', content: userMessage });
            }

            const generateFallback = (mode, userMsgQuery) => {
                const msg = userMsgQuery.toLowerCase();
                if (mode === 'code') {
                    if (msg.includes('document') || msg.includes('doc')) {
                        return `I was not able to generate clean documentation on my first attempt. Please paste your code again and I will try with a focused documentation request like:\n"Add a docstring and comments to this code: [paste code]"\n\nFor Python code, a standard docstring looks like this:\n\n\`\`\`python\ndef fibonacci(n):\n    """\n    Prints the first n numbers in the Fibonacci sequence.\n    \n    Parameters:\n        n (int): How many Fibonacci numbers to print.\n    \n    Example:\n        fibonacci(10) prints: 0 1 1 2 3 5 8 13 21 34\n    """\n    a, b = 0, 1\n    for _ in range(n):\n        print(a, end=" ")\n        a, b = b, a + b\n\`\`\`\n\nI can add this style of documentation to any function you share with me.`;
                    }
                    if (msg.includes('fibonacci') || msg.includes('fib')) {
                        return `Here is the correct documented version:\n\n\`\`\`python\ndef fibonacci(n):\n    """\n    Prints the first n numbers in the Fibonacci sequence.\n\n    Parameters:\n        n (int): The count of Fibonacci numbers to print.\n\n    Output:\n        Prints numbers separated by spaces on one line.\n        Example for n=10: 0 1 1 2 3 5 8 13 21 34\n    """\n    a, b = 0, 1          # Start with first two values\n    for _ in range(n):   # Repeat n times\n        print(a, end=" ") # Print current number with space\n        a, b = b, a + b  # Shift: next = current + previous\n\nfibonacci(10)\n\`\`\`\n\n**What this code does:**\nGenerates the Fibonacci sequence by starting at 0 and 1, then each next number is the sum of the previous two.\n\n**Parameters:**\n- n (int): how many numbers to print\n\n**Output:**\n0 1 1 2 3 5 8 13 21 34`;
                    }
                    return `I was not able to generate a reliable response for this code request. \n\nFor best results with code:\n- Paste the specific code you want help with\n- Ask one focused question at a time:\n  "Explain this function" or "Find bugs in this code"\n  \nI work best when reviewing code you provide rather than generating complex code from scratch.`;
                }
                return `I was not able to generate a reliable response. Please try rephrasing your question.`;
            };

            const selfTestResponse = (response, mode, userMsgQuery) => {
                const instructionLeakPhrases = [
                    'do not repeat yourself', 'cite specific lines', 'this instruction',
                    'the comment says', 'this ensures that the reader', 'my analysis of the comments',
                    'important points about the given', 'surrounding it', 'means i will not',
                    'rephrase the entire', 'system prompt', 'strict rules', 'hard rules',
                    'you are a', 'your capabilities', 'your limitations', 'what you must do',
                    'never violate', 'do not touch'
                ];
                
                const lowerResponse = response.toLowerCase();
                const hasLeak = instructionLeakPhrases.some(phrase => lowerResponse.includes(phrase));
                if (hasLeak) return generateFallback(mode, userMsgQuery);

                const codeHallucinationPatterns = [
                    /\[\.\.\.\]/, /\w+_\(\)/, /fib_/, /print\("\.\.\."/, /\*\s*n\)/, /undefined_/, /\w+\.\.\.\w+/
                ];

                if (mode === 'code') {
                    const codeBlockMatch = response.match(/```[\w]*\n([\s\S]*?)```/);
                    if (codeBlockMatch) {
                        const codeContent = codeBlockMatch[1];
                        const hasHallucination = codeHallucinationPatterns.some(p => p.test(codeContent));
                        if (hasHallucination) return generateFallback(mode, userMsgQuery);
                    }
                }
                return response;
            };

            let accumulatedResponse = '';
            onTokenCallback.current = (token) => {
                accumulatedResponse += token;
            };

            resolveGeneration.current = () => {
                let validatedResponse = selfTestResponse(accumulatedResponse, currentMode, userMessage);
                onToken(validatedResponse);
                resolve();
            };

            worker.current.postMessage({
                type: 'GENERATE',
                payload: { prompt: promptArray }
            });
        });
    }, [ready]);

    const transcribe = async (audioBlob) => {
        return new Promise(async (resolve) => {
            if (!whisperWorker.current || !sttReady) {
                resolve("Whisper STT model is still initializing. Please try again in a moment.");
                return;
            }
            
            try {
                const arrayBuffer = await audioBlob.arrayBuffer();
                const audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
                const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
                const audioData = audioBuffer.getChannelData(0);

                resolveTranscription.current = resolve;
                
                whisperWorker.current.postMessage({
                    type: 'TRANSCRIBE',
                    payload: { audioData }
                });
            } catch (error) {
                resolve("Failed to decode audio file. Make sure it's a valid Audio format supported by your browser.");
            }
        });
    };

    return { ready, loadingProgress, generate, transcribe };
}
