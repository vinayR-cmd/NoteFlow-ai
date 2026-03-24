import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, RefreshCw, ThumbsUp, ThumbsDown } from 'lucide-react';
import './MessageBubble.css';

export default function MessageBubble({ message, isGenerating, isLastAi, onRegenerate }) {
    const isUser = message.role === 'user';

    const handleCopy = () => {
        navigator.clipboard.writeText(message.content);
    };

    if (isUser) {
        return (
            <div className="message-wrapper user">
                <div className="message-bubble user-bubble">
                    {message.content}
                </div>
            </div>
        );
    }

    // AI Message
    const isLoading = isGenerating && isLastAi && !message.content;

    return (
        <div className="message-wrapper ai">
            <div className="ai-label">MindFlow AI</div>
            <div className="message-bubble ai-bubble">
                {isLoading ? (
                    <div className="typing-indicator">
                        <span>●</span><span>●</span><span>●</span>
                    </div>
                ) : (
                    <ReactMarkdown
                        components={{
                            code({node, inline, className, children, ...props}) {
                                const match = /language-(\w+)/.exec(className || '');
                                return !inline && match ? (
                                    <div className="code-block-wrapper">
                                        <div className="code-header">
                                            <span className="lang-id">{match[1]}</span>
                                            <button 
                                                className="copy-code-btn" 
                                                onClick={() => navigator.clipboard.writeText(String(children).replace(/\n$/, ''))}
                                            >
                                                <Copy size={12}/> Copy Code
                                            </button>
                                        </div>
                                        <SyntaxHighlighter
                                            {...props}
                                            children={String(children).replace(/\n$/, '')}
                                            style={vscDarkPlus}
                                            language={match[1]}
                                            PreTag="div"
                                            className="syntax-highlighter-custom"
                                        />
                                    </div>
                                ) : (
                                    <code {...props} className={className}>
                                        {children}
                                    </code>
                                );
                            }
                        }}
                    >
                        {message.content + (isGenerating && isLastAi ? ' ▋' : '')}
                    </ReactMarkdown>
                )}
            </div>

            {!isGenerating && message.content && (
                <div className="ai-actions">
                    <button className="action-icn" onClick={handleCopy} title="Copy response">
                        <Copy size={14} />
                    </button>
                    {isLastAi && (
                        <button className="action-icn" onClick={onRegenerate} title="Regenerate">
                            <RefreshCw size={14} />
                        </button>
                    )}
                    <button className="action-icn" title="Good response">
                        <ThumbsUp size={14} />
                    </button>
                    <button className="action-icn" title="Bad response">
                        <ThumbsDown size={14} />
                    </button>
                </div>
            )}
        </div>
    );
}
