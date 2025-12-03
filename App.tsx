
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, Part, Content } from "@google/genai";
import { GEMINI_MODEL_NAME, SYSTEM_INSTRUCTION } from './constants';
import { identifyAttackKind } from './services/geminiService';
import { Message } from './types';
import Header from './components/Header';
import WelcomeScreen from './components/WelcomeScreen';
import MessageBubble from './components/MessageBubble';
import ChatInput from './components/ChatInput';
import LoadingSpinner from './components/LoadingSpinner';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const storedMessages = localStorage.getItem('chatMessages');
      return storedMessages ? JSON.parse(storedMessages) : [];
    } catch (error) {
      console.error("Failed to parse messages from localStorage", error);
      return [];
    }
  });
  const [history, setHistory] = useState<Content[]>(() => {
     try {
      const storedHistory = localStorage.getItem('chatHistory');
      return storedHistory ? JSON.parse(storedHistory) : [];
    } catch (error) {
      console.error("Failed to parse history from localStorage", error);
      return [];
    }
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);

  useEffect(() => {
    localStorage.setItem('chatMessages', JSON.stringify(messages));
    localStorage.setItem('chatHistory', JSON.stringify(history));
  }, [messages, history]);
  
  useEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (chatContainer && isAtBottomRef.current) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [messages]);

  const handleScroll = () => {
      const chatContainer = chatContainerRef.current;
      if (chatContainer) {
          const { scrollTop, scrollHeight, clientHeight } = chatContainer;
          // A buffer of 5px helps account for rounding issues
          isAtBottomRef.current = scrollHeight - scrollTop - clientHeight < 5;
      }
  };

  const handleSendMessage = useCallback(async (userInput: string, imageBase64?: string) => {
    if (!userInput.trim() && !imageBase64 || loading) return;

    isAtBottomRef.current = true;
    const imagePart: Part | null = imageBase64 ? { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } } : null;
    const userMessage: Message = { id: Date.now(), sender: 'user', content: userInput, image: imageBase64 };
    
    const userParts: Part[] = [];
    if (imagePart) userParts.push(imagePart);
    if (userInput.trim()) userParts.push({ text: userInput });
    
    setMessages(prev => [...prev, userMessage]);

    const isFirstMessage = history.length === 0;

    if (isFirstMessage && imageBase64) {
      // First message with an image, handle directly
      const botMessageId = Date.now() + 1;
      const placeholderMessage: Message = { id: botMessageId, sender: 'bot', content: '' };
      setMessages(prev => [...prev, placeholderMessage]);
      setLoading(true);
      setLoadingMessage("Đang phân tích hình ảnh...");

      const currentHistory = [{ role: 'user', parts: userParts }];
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const responseStream = await ai.models.generateContentStream({
            model: GEMINI_MODEL_NAME,
            contents: currentHistory,
            config: { systemInstruction: SYSTEM_INSTRUCTION, temperature: 0.7, topP: 0.95, topK: 64 },
        });
        
        let fullResponse = '';
        for await (const chunk of responseStream) {
            const chunkText = chunk.text;
            if (chunkText) {
                fullResponse += chunkText;
                setMessages(prev => prev.map(msg => 
                    msg.id === botMessageId ? { ...msg, content: fullResponse } : msg
                ));
            }
        }
        
        const attackTypeMatch = fullResponse.match(/Phân tích cho:\s*([^\n\r]*)/i);
        const attackType = attackTypeMatch ? attackTypeMatch[1].trim().replace(/\*+/g, '') : null;
        
        setMessages(prev => prev.map(msg => 
            msg.id === botMessageId ? { ...msg, content: fullResponse, attackType: attackType } : msg
        ));
        
        setHistory([...currentHistory, { role: 'model', parts: [{ text: fullResponse }] }]);
      } catch (err: any) {
            console.error('Failed to process first image message:', err);
            const errorMessageContent = "Rất tiếc, đã có sự cố xảy ra. Vui lòng thử lại sau.";
            setMessages(prev => prev.map(msg => 
                msg.id === botMessageId ? { ...msg, content: errorMessageContent } : msg
            ));
      } finally {
        setLoading(false);
      }
    } else if (isFirstMessage) { // First message, no image
        setLoading(true);
        setLoadingMessage("Đang phân tích tình hình...");
        try {
            const attackType = await identifyAttackKind(userInput);
            
            if (attackType) {
                setLoadingMessage("Đang tạo hướng dẫn...");
                const guidancePrompt = `Cung cấp hướng dẫn điều tra chi tiết cho một cuộc tấn công thuộc loại: ${attackType}.`;
                
                const botMessageId = Date.now() + 1;
                const placeholderMessage: Message = { id: botMessageId, sender: 'bot', content: '', attackType };
                setMessages(prev => [...prev, placeholderMessage]);
                setLoading(false);

                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                const responseStream = await ai.models.generateContentStream({
                    model: GEMINI_MODEL_NAME,
                    contents: [{ role: 'user', parts: [{ text: guidancePrompt }] }],
                    config: { systemInstruction: SYSTEM_INSTRUCTION, temperature: 0.7, topP: 0.95, topK: 64 },
                });
                
                let fullResponse = '';
                for await (const chunk of responseStream) {
                    const chunkText = chunk.text;
                    if (chunkText) {
                        fullResponse += chunkText;
                        setMessages(prev => prev.map(msg => 
                            msg.id === botMessageId ? { ...msg, content: fullResponse } : msg
                        ));
                    }
                }
                
                setMessages(prev => prev.map(msg => 
                    msg.id === botMessageId ? { ...msg, content: fullResponse, attackType } : msg
                ));
                
                setHistory([
                    { role: 'user', parts: userParts },
                    { role: 'model', parts: [{ text: fullResponse }] }
                ]);
            } else {
                const errorMessage = "Rất tiếc, tôi không thể xác định loại tấn công từ mô tả của bạn. Vui lòng cung cấp thêm chi tiết.";
                const botMessage: Message = { id: Date.now() + 1, sender: 'bot', content: errorMessage };
                setMessages(prev => [...prev, botMessage]);
                setHistory([
                    { role: 'user', parts: userParts },
                    { role: 'model', parts: [{ text: errorMessage }] }
                ]);
            }
        } catch (err: any) {
            console.error('Failed to process first message:', err);
            const errorMessageContent = "Rất tiếc, đã có sự cố xảy ra khi xử lý yêu cầu của bạn. Vui lòng thử lại sau.";
            const errorBotMessage: Message = { id: Date.now() + 1, sender: 'bot', content: errorMessageContent };
            setMessages(prev => [...prev, errorBotMessage]);
        } finally {
            setLoading(false);
        }
    } else { // Follow-up messages
        const botMessageId = Date.now() + 1;
        const placeholderMessage: Message = { id: botMessageId, sender: 'bot', content: '' };
        setMessages(prev => [...prev, placeholderMessage]);

        const currentHistory = [...history, { role: 'user', parts: userParts }];
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const responseStream = await ai.models.generateContentStream({
                model: GEMINI_MODEL_NAME,
                contents: currentHistory,
                config: { systemInstruction: SYSTEM_INSTRUCTION, temperature: 0.7, topP: 0.95, topK: 64 },
            });
            
            let fullResponse = '';
            for await (const chunk of responseStream) {
                const chunkText = chunk.text;
                if (chunkText) {
                    fullResponse += chunkText;
                    setMessages(prev => prev.map(msg => 
                        msg.id === botMessageId ? { ...msg, content: fullResponse } : msg
                    ));
                }
            }
            
            const attackTypeMatch = fullResponse.match(/Phân tích cho:\s*([^\n\r]*)/i);
            const attackType = attackTypeMatch ? attackTypeMatch[1].trim().replace(/\*+/g, '') : null;
            
            setMessages(prev => prev.map(msg => 
                msg.id === botMessageId ? { ...msg, content: fullResponse, attackType: attackType } : msg
            ));
            
            setHistory([...currentHistory, { role: 'model', parts: [{ text: fullResponse }] }]);
        } catch (err: any) {
            console.error('Failed to process follow-up message:', err);
            const errorMessageContent = "Rất tiếc, đã có sự cố xảy ra. Vui lòng thử lại sau.";
            setMessages(prev => prev.map(msg => 
                msg.id === botMessageId ? { ...msg, content: errorMessageContent } : msg
            ));
        }
    }
  }, [loading, history]);
  
  const handlePresetClick = useCallback(async (attackDisplayName: string) => {
      if (loading) return;
      
      const userMessageContent = `Hãy cho tôi biết các bước điều tra cho một cuộc tấn công ${attackDisplayName}.`;
      handleSendMessage(userMessageContent);

  }, [loading, handleSendMessage]);

  const handleClearChat = useCallback(() => {
    setMessages([]);
    setHistory([]);
  }, []);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 h-screen">
      <Header onClearChat={handleClearChat} />

      <main 
        ref={chatContainerRef} 
        onScroll={handleScroll}
        className="flex-grow w-full max-w-4xl bg-white/80 backdrop-blur-sm shadow-lg rounded-xl p-6 overflow-y-auto mb-6 scroll-smooth"
      >
        {messages.length === 0 && !loading && (
          <WelcomeScreen onPresetClick={handlePresetClick} />
        )}
        <div className="space-y-6">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
        </div>
        {loading && <LoadingSpinner message={loadingMessage} />}
      </main>

      <ChatInput onSendMessage={handleSendMessage} loading={loading} placeholder={messages.length === 0 ? "Mô tả tình huống ở đây..." : "Hỏi một câu hỏi tiếp theo..."} />
    </div>
  );
};

export default App;
