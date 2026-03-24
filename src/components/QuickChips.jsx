import React from 'react';
import './QuickChips.css';

const CHIPS_BY_MODE = {
    writing: [
        { icon: '📧', text: 'Write an email', prompt: 'Write a professional email for: ' },
        { icon: '📝', text: 'Draft a document', prompt: 'Create a well-structured document about: ' },
        { icon: '✨', text: 'Creative story', prompt: 'Write a creative short story about: ' },
        { icon: '📋', text: 'Write a resume', prompt: 'Write a resume for: ' },
        { icon: '💼', text: 'Business proposal', prompt: 'Draft a business proposal for: ' },
        { icon: '🔁', text: 'Rewrite this', prompt: 'Rewrite the following text to make it better:\n\n' }
    ],
    document: [
        { icon: '📊', text: 'Summarize document', prompt: 'Give me a comprehensive summary of this document with key points.' },
        { icon: '❓', text: 'Ask a question', prompt: 'Answer this question about the document: ' },
        { icon: '🔍', text: 'Find key points', prompt: 'List the 5 most important points from this document.' },
        { icon: '📌', text: 'Extract action items', prompt: 'Extract all action items and tasks mentioned in this document.' },
        { icon: '🌐', text: 'Translate content', prompt: 'Translate the key points of this document to: ' },
        { icon: '📈', text: 'Analyze data', prompt: 'Analyze the data and metrics mentioned in the document.' }
    ],
    code: [
        { icon: '🐛', text: 'Find bugs', prompt: 'Review this code and identify all bugs, errors, and potential issues. List each bug with the line number and explanation.' },
        { icon: '📖', text: 'Explain code', prompt: 'Explain what this code does in simple terms, section by section.' },
        { icon: '📝', text: 'Generate docs', prompt: 'Generate comprehensive documentation for this code including function descriptions, parameters, and return values.' },
        { icon: '⚡', text: 'Optimize code', prompt: 'Identify performance issues and suggest optimizations for this code.' },
        { icon: '🔄', text: 'Convert language', prompt: 'Convert this code to: ' },
        { icon: '✅', text: 'Write tests', prompt: 'Write unit tests for this code.' }
    ],
    meeting: [
        { icon: '🎙️', text: 'Start recording', action: 'START_RECORDING' },
        { icon: '📋', text: 'Summarize meeting', prompt: 'Summarize this meeting transcript.' },
        { icon: '✅', text: 'Extract action items', prompt: 'List all action items and tasks from this meeting.' },
        { icon: '👥', text: 'Identify speakers', prompt: 'Identify the speakers and summarize what each person said.' },
        { icon: '📅', text: 'List decisions', prompt: 'List all key decisions made during this meeting.' },
        { icon: '📧', text: 'Draft follow-up email', prompt: 'Draft a follow-up email to participants based on this transcript.' }
    ]
};

export default function QuickChips({ modeId, onSelectChip }) {
    const chips = CHIPS_BY_MODE[modeId] || CHIPS_BY_MODE.writing;

    return (
        <div className="quick-chips-container">
            {chips.map((chip, idx) => (
                <button 
                    key={idx} 
                    className="quick-chip-btn"
                    onClick={() => onSelectChip({ ...chip, label: `${chip.icon} ${chip.text}` })}
                >
                    <span className="chip-icon">{chip.icon}</span>
                    {chip.text}
                </button>
            ))}
        </div>
    );
}
