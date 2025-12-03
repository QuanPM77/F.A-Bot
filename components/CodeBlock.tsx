
import React, { useState } from 'react';

interface CodeBlockProps {
  code: string;
  language?: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = 'bash' }) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = async () => {
        if (!code) return;
        try {
            await navigator.clipboard.writeText(code.trim());
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
            alert('Failed to copy text.');
        }
    };

    const highlightSyntax = (codeString: string, lang: string) => {
        if (lang === 'python') {
            const keywords = ['def', 'return', 'import', 'from', 'if', 'else', 'elif', 'for', 'while', 'in', 'and', 'or', 'not', 'True', 'False', 'None', 'class', 'try', 'except', 'finally', 'with', 'as', 'print', 'async', 'await', 'lambda', 'yield'];
            const comments = /(#.*)/g;
            const strings = /(".*?"|'.*?')/g;
            const numbers = /\b(\d+)\b/g;

            // More robust regex to avoid splitting words
            const regex = new RegExp(`\\b(${keywords.join('|')})\\b|(${comments.source})|(${strings.source})|(${numbers.source})`, 'g');
            
            const parts = codeString.split(regex).filter(Boolean);
            
            return parts.map((part, index) => {
                if (keywords.includes(part)) {
                    return <span key={index} className="text-cyan-400">{part}</span>;
                } else if (part.match(strings)) {
                    return <span key={index} className="text-green-400">{part}</span>;
                } else if (part.match(comments)) {
                    return <span key={index} className="text-gray-500 italic">{part}</span>;
                } else if (part.match(numbers)) {
                    return <span key={index} className="text-amber-400">{part}</span>;
                }
                return <span key={index}>{part}</span>;
            });
        }

        // Default: bash highlighting
        const sudoKeyword = 'sudo';
        const mainCommands = [
            'grep', 'tail', 'journalctl', 'whois', 'geoiplookup', 'tcpdump', 'tshark', 'ss', 'netstat', 
            'arp', 'iptables', 'nmap', 'ufw', 'cat', 'ls', 'cd', 'mkdir', 'cp', 'mv', 'rm', 
            'chmod', 'chown', 'tar', 'zip', 'unzip', 'wget', 'curl'
        ];
        
        const regex = new RegExp(`\\b(${sudoKeyword}|${mainCommands.join('|')})\\b`, 'g');
        const parts = codeString.split(regex);

        return parts.map((part, index) => {
            if (part === sudoKeyword) {
                return <span key={index} className="text-red-400 font-bold">{part}</span>;
            } else if (mainCommands.includes(part)) {
                return <span key={index} className="text-cyan-400 font-bold">{part}</span>;
            }
            return <span key={index}>{part}</span>;
        });
    };


    return (
        <div className="relative group my-3">
            <pre className="bg-gray-900 font-mono p-4 pr-12 rounded-lg text-sm overflow-x-auto shadow-inner">
                <code className="font-semibold text-gray-300 whitespace-pre-wrap">
                    {highlightSyntax(code.trim(), language)}
                </code>
            </pre>
            <button
                onClick={handleCopy}
                className="absolute top-2 right-2 p-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md opacity-0 group-hover:opacity-100 transition-all duration-200 focus:opacity-100"
                aria-label={isCopied ? "Copied" : "Copy code"}
            >
                {isCopied ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                )}
            </button>
        </div>
    );
};

export default CodeBlock;
