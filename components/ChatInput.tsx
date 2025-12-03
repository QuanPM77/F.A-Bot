import React, { useState, useRef, useEffect } from 'react';
import { fileToBase64 } from '../utils/imageUtils';

interface ChatInputProps {
  onSendMessage: (message: string, imageBase64?: string) => void;
  loading: boolean;
  placeholder: string;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, loading, placeholder }) => {
  const [userInput, setUserInput] = useState('');
  const [image, setImage] = useState<{ preview: string, data: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto'; // Reset height
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${scrollHeight}px`; // Set to scroll height
    }
  }, [userInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userInput.trim() || image) {
      onSendMessage(userInput, image?.data);
      setUserInput('');
      setImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setImage({
        preview: URL.createObjectURL(file),
        data: base64,
      });
    }
  };
  
  const removeImage = () => {
    setImage(null);
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <section className="w-full max-w-4xl flex-shrink-0">
      <form onSubmit={handleSubmit} className="relative bg-white rounded-xl border border-gray-400 shadow-lg">
        {image && (
          <div className="p-2 relative">
            <img src={image.preview} alt="Preview" className="h-20 w-20 object-cover rounded" />
            <button
              type="button"
              onClick={removeImage}
              className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full h-6 w-6 flex items-center justify-center font-bold text-xs"
              aria-label="Remove image"
            >&times;</button>
          </div>
        )}
        <div className="flex items-start p-1">
          <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="p-3 text-gray-500 hover:text-indigo-600 transition-colors"
              aria-label="Attach image"
            >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </button>
           <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              className="hidden"
              accept="image/*"
            />
          <textarea
            ref={textareaRef}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full p-3 border-none bg-transparent rounded-xl text-lg focus:ring-0 transition resize-none overflow-y-hidden"
            rows={1}
            disabled={loading}
            aria-label="Chat input"
          />
          <button
            type="submit"
            disabled={loading || (!userInput.trim() && !image)}
            className="m-1 p-3 rounded-lg text-white transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed bg-indigo-600 hover:bg-indigo-700 self-end"
            aria-label="Send message"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009.172 15V4.828a1 1 0 00-.894-.947z" />
            </svg>
          </button>
        </div>
      </form>
    </section>
  );
};

export default ChatInput;