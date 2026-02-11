import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Send, Book, Bot, User as UserIcon } from 'lucide-react';
import { ChatMessage } from '../types';
import { mockStreamTutor } from '../services/api';
// CSS is loaded via link tag in index.html to avoid ESM import errors

const ChatSocratico: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      role: 'system',
      content: '¡Hola! Soy tu tutor socrático. Estoy aquí para ayudarte a razonar sobre tus materias, no para darte las respuestas. ¿Qué tema estudiamos hoy?',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeSources, setActiveSources] = useState<{ title: string; url: string }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsStreaming(true);

    // Create a placeholder for the assistant response
    const assistantMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now()
    }]);

    try {
      // Simulate streaming from n8n -> Proxy -> SSE
      await mockStreamTutor(userMsg.content, (chunk) => {
        setMessages(prev => prev.map(msg => 
          msg.id === assistantMsgId ? { ...msg, content: chunk } : msg
        ));
      }, (sources) => {
        setActiveSources(sources);
        setIsStreaming(false);
      });
    } catch (error) {
      console.error(error);
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex h-full bg-slate-50">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full max-w-4xl mx-auto w-full p-4">
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar pb-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' ? 'bg-blue-600' : 'bg-emerald-600'
              }`}>
                {msg.role === 'user' ? <UserIcon size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
              </div>
              
              <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white border border-slate-200 text-slate-800'
              }`}>
                {msg.role === 'system' ? (
                   <p className="text-sm">{msg.content}</p>
                ) : (
                  <div className={`prose prose-sm max-w-none ${msg.role === 'user' ? 'prose-invert' : ''}`}>
                    <ReactMarkdown
                      remarkPlugins={[remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2 mt-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu duda sobre el temario..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 placeholder-slate-400 px-4 py-2"
            disabled={isStreaming}
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || isStreaming}
            className={`p-2 rounded-lg transition-colors ${
              !input.trim() || isStreaming
                ? 'bg-slate-100 text-slate-400' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Send size={20} />
          </button>
        </div>
      </div>

      {/* Dynamic Citations Sidebar (Citado Dinámico) */}
      <div className="w-80 border-l border-slate-200 bg-white p-6 hidden lg:block overflow-y-auto">
        <h3 className="font-semibold text-slate-800 mb-6 flex items-center gap-2">
          <Book size={20} className="text-blue-600" />
          Fuentes y Contexto
        </h3>
        
        {activeSources.length === 0 ? (
          <div className="text-center text-slate-400 mt-10">
            <p className="text-sm">Las fuentes relevantes aparecerán aquí cuando el tutor responda.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeSources.map((source, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 hover:border-blue-300 transition-colors cursor-pointer">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Fuente {idx + 1}</p>
                <p className="text-sm font-medium text-blue-700 hover:underline">{source.title}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatSocratico;