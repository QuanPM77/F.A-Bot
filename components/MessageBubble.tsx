import React, { useState } from 'react';
import { Message } from '../types';
import BotMessageRenderer from './BotMessageRenderer';
import TypingIndicator from './TypingIndicator';

interface MessageBubbleProps {
  message: Message;
}

const renderUserMessage = (content: string) => {
  const html = content
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;")
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="bg-indigo-400 text-white font-mono px-1.5 py-0.5 rounded text-sm">$1</code>');
  return <p className="font-medium whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: html }} />;
};


const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
      if (!message.content) return;
      try {
          await navigator.clipboard.writeText(message.content.trim());
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
      } catch (err) {
          console.error('Failed to copy message: ', err);
          alert('Failed to copy message.');
      }
  };

  const isUser = message.sender === 'user';
  
  return (
    <div className={`flex items-end gap-3 ${isUser ? 'justify-end' : 'justify-start'} message-appear`}>
      {!isUser && (
        <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-indigo-500 text-white self-start">
            🛡️
        </div>
      )}
      <div className={`relative group max-w-xl lg:max-w-2xl p-4 rounded-lg shadow-md ${isUser ? 'bg-indigo-500 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
        {message.attackType && (
          <h3 className="text-lg font-bold text-indigo-800 bg-indigo-100 -m-4 p-4 mb-3 rounded-t-lg">
            Phân tích cho: <span className="text-blue-700">{message.attackType}</span>
          </h3>
        )}
        <div className="max-w-none space-y-3">
          {message.image && (
            <img src={`data:image/jpeg;base64,${message.image}`} alt="User upload" className="rounded-lg max-w-xs lg:max-w-sm" />
          )}
          {isUser ? (
            message.content && renderUserMessage(message.content)
          ) : (
            message.content ? <BotMessageRenderer content={message.content} /> : <TypingIndicator />
          )}
        </div>
        {!isUser && message.content && (
           <button
                onClick={handleCopy}
                className="absolute -bottom-2 -right-2 p-1.5 bg-white border border-gray-200 hover:bg-gray-200 text-gray-500 rounded-full shadow opacity-0 group-hover:opacity-100 transition-all duration-200 focus:opacity-100"
                aria-label={isCopied ? "Copied" : "Copy message"}
            >
                {isCopied ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 012-2h4a2 2 0 012 2v10a2 2 0 01-2 2H10a2 2 0 01-2-2V5z"/>
                    </svg>
                )}
            </button>
        )}
      </div>
       {isUser && (
        <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-gray-300 text-gray-700 self-start">
            🧑‍💻
        </div>
      )}
    </div>
  );
};

export default React.memo(MessageBubble);