import React from 'react';
import CodeBlock from './CodeBlock';

const BotMessageRenderer: React.FC<{ content: string }> = ({ content }) => {
    // Split the content by code block delimiters (```).
    // Parts at odd indices are code, parts at even indices are regular text.
    const parts = content.split(/```/);

    const renderTextPart = (text: string, key: string | number) => {
        if (!text.trim()) return null;

        // Process paragraphs within this text part
        const blocks = text.split(/(\r\n|\n){2,}/).filter(b => b && b.trim());

        return (
            <div key={key}>
                {blocks.map((block, i) => {
                    const blockKey = `${key}-${i}`;
                    // Unordered list (starts with - or *)
                    if (/^\s*[-*]\s/.test(block)) {
                        const items = block.trim().split('\n').map(item => item.trim().replace(/^[-*]\s*/, ''));
                        return (
                            <ul key={blockKey} className="list-disc list-outside pl-6 space-y-1.5 my-2">
                                {items.map((item, j) => {
                                    const html = item
                                        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>')
                                        .replace(/`([^`]+)`/g, '<code class="bg-gray-800 text-white font-mono px-1.5 py-0.5 rounded text-sm">$1</code>');
                                    return <li key={`${blockKey}-${j}`} dangerouslySetInnerHTML={{ __html: html }} />;
                                })}
                            </ul>
                        );
                    }

                    // Heading-like pattern (e.g., "1. Lọc log:")
                    if (block.match(/^\d+\.\s.*:$/)) {
                        const html = block
                            .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>')
                            .replace(/`([^`]+)`/g, '<code class="bg-gray-800 text-white font-mono px-1.5 py-0.5 rounded text-sm">$1</code>');
                        return <h4 key={blockKey} className="font-bold text-base text-indigo-800 mt-4 mb-1" dangerouslySetInnerHTML={{ __html: html }} />;
                    }
                    
                    // Default paragraph
                    const html = block
                        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>')
                        .replace(/`([^`]+)`/g, '<code class="bg-gray-800 text-white font-mono px-1.5 py-0.5 rounded text-sm">$1</code>')
                        .replace(/\n/g, '<br />'); // Preserve single line breaks

                    return <p key={blockKey} dangerouslySetInnerHTML={{ __html: html }} className="my-2" />;
                })}
            </div>
        );
    };

    return (
        <div className="text-gray-800 leading-relaxed">
            {parts.map((part, index) => {
                if (index % 2 === 1) { // This is a code block
                    let code = part;
                    let language = 'bash'; // Default language
                    const firstNewline = part.indexOf('\n');
                    const firstLine = part.substring(0, firstNewline !== -1 ? firstNewline : part.length).trim();
                    
                    // Check if the first line is a language specifier (e.g., 'python', 'bash')
                    if (firstNewline !== -1 && firstLine.length > 0 && firstLine.length < 20 && !firstLine.includes(' ')) {
                        language = firstLine.toLowerCase();
                        code = part.substring(firstNewline + 1);
                    }
                    
                    return <CodeBlock key={index} code={code} language={language} />;
                } else { // This is regular text
                    return renderTextPart(part, `text-${index}`);
                }
            })}
        </div>
    );
};

export default BotMessageRenderer;