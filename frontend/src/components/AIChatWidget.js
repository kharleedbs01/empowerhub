import React, { useState, useRef, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const QUICK_QUESTIONS = [
  'How do I apply for a program?',
  'What programs are available?',
  'How long does review take?',
  'What are the eligibility requirements?',
  'How do I track my application?',
];

const TypingIndicator = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '12px 16px' }}>
    {[0, 1, 2].map(i => (
      <div key={i} style={{
        width: '8px', height: '8px', borderRadius: '50%',
        background: 'var(--green-400)',
        animation: 'bounce 1.4s ease-in-out infinite',
        animationDelay: `${i * 0.2}s`
      }} />
    ))}
  </div>
);

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "👋 Hello! I'm **EmpowerBot**, your AI assistant for EmpowerHub.\n\nI'm here to help you with:\n• Finding the right programs\n• Understanding how to apply\n• Tracking your applications\n• Any questions about our platform\n\nHow can I help you today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput('');

    const userMsg = { role: 'user', content: userText };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);

    try {
      const endpoint = isAuthenticated() ? '/ai/chat' : '/ai/chat-public';
      const payload = {
        messages: newMessages
          .filter(m => m.role !== 'system')
          .map(m => ({ role: m.role, content: m.content }))
      };

      const { data } = await api.post(endpoint, payload);
      const assistantMsg = { role: 'assistant', content: data.reply };
      setMessages(prev => [...prev, assistantMsg]);

      if (!open) setUnread(prev => prev + 1);
    } catch (err) {
      const errorMsg = {
        role: 'assistant',
        content: '⚠️ Sorry, I\'m having trouble connecting right now. Please try again in a moment, or contact us at info@empowerhub.gov.ng'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatMessage = (content) => {
    // Simple markdown-like formatting
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <>
      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        .chat-bubble-btn { transition: all 0.3s cubic-bezier(0.34,1.56,0.64,1); }
        .chat-bubble-btn:hover { transform: scale(1.08); }
        .chat-msg { animation: slideUp 0.25s ease; }
      `}</style>

      {/* Floating Chat Button */}
      <div style={{ position: 'fixed', bottom: '28px', right: '28px', zIndex: 9999 }}>
        {!open && (
          <div style={{ position: 'relative' }}>
            {/* Pulse ring */}
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              background: 'var(--green-500)', opacity: 0.3,
              animation: 'pulse-ring 2s ease-out infinite'
            }} />
            <button
              className="chat-bubble-btn"
              onClick={() => setOpen(true)}
              style={{
                width: '60px', height: '60px', borderRadius: '50%', border: 'none',
                background: 'linear-gradient(135deg, var(--green-600), var(--blue-700))',
                color: 'white', fontSize: '26px', cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(16,185,129,0.45)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative'
              }}
              title="Chat with EmpowerBot"
            >
              🤖
              {unread > 0 && (
                <div style={{
                  position: 'absolute', top: '-4px', right: '-4px',
                  width: '20px', height: '20px', borderRadius: '50%',
                  background: 'var(--danger)', color: 'white',
                  fontSize: '11px', fontWeight: '700',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '2px solid white'
                }}>{unread}</div>
              )}
            </button>
          </div>
        )}

        {/* Chat Window */}
        {open && (
          <div style={{
            width: '380px', height: '540px', background: 'white',
            borderRadius: '20px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
            animation: 'slideUp 0.3s ease',
            border: '1px solid var(--gray-200)'
          }}>
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, var(--green-700), var(--blue-800))',
              padding: '16px 20px', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px'
                }}>🤖</div>
                <div>
                  <div style={{ fontWeight: '700', fontSize: '15px' }}>EmpowerBot</div>
                  <div style={{ fontSize: '11px', opacity: 0.8, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green-400)' }} />
                    AI Assistant • Always Online
                  </div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >✕</button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {messages.map((msg, i) => (
                <div key={i} className="chat-msg" style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  {msg.role === 'assistant' && (
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--green-500), var(--blue-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', marginRight: '8px', flexShrink: 0, marginTop: '2px' }}>🤖</div>
                  )}
                  <div style={{
                    maxWidth: '78%', padding: '10px 14px',
                    borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, var(--green-600), var(--green-700))'
                      : 'var(--gray-100)',
                    color: msg.role === 'user' ? 'white' : 'var(--gray-800)',
                    fontSize: '13px', lineHeight: '1.6',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
                  }}
                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                  />
                </div>
              ))}

              {loading && (
                <div className="chat-msg" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--green-500), var(--blue-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>🤖</div>
                  <div style={{ background: 'var(--gray-100)', borderRadius: '18px 18px 18px 4px' }}>
                    <TypingIndicator />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick questions */}
            {messages.length <= 2 && !loading && (
              <div style={{ padding: '0 16px 8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {QUICK_QUESTIONS.map((q, i) => (
                  <button key={i} onClick={() => sendMessage(q)}
                    style={{
                      padding: '5px 10px', borderRadius: '999px', border: '1px solid var(--green-300)',
                      background: 'var(--green-50)', color: 'var(--green-700)',
                      fontSize: '11px', fontWeight: '500', cursor: 'pointer', transition: 'all 0.15s'
                    }}
                    onMouseOver={e => { e.target.style.background = 'var(--green-100)'; }}
                    onMouseOut={e => { e.target.style.background = 'var(--green-50)'; }}
                  >{q}</button>
                ))}
              </div>
            )}

            {/* Input */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--gray-100)', display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask EmpowerBot anything..."
                disabled={loading}
                rows={1}
                style={{
                  flex: 1, padding: '10px 14px', borderRadius: '24px',
                  border: '1.5px solid var(--gray-300)', fontSize: '13px',
                  resize: 'none', outline: 'none', lineHeight: '1.5',
                  fontFamily: 'var(--font-body)', maxHeight: '80px',
                  transition: 'border-color 0.2s'
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--green-500)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--gray-300)'; }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                style={{
                  width: '40px', height: '40px', borderRadius: '50%', border: 'none',
                  background: input.trim() && !loading
                    ? 'linear-gradient(135deg, var(--green-600), var(--green-700))'
                    : 'var(--gray-200)',
                  color: input.trim() && !loading ? 'white' : 'var(--gray-400)',
                  fontSize: '18px', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s', flexShrink: 0
                }}
              >➤</button>
            </div>

            {/* Footer */}
            <div style={{ padding: '6px 16px 10px', textAlign: 'center', fontSize: '10px', color: 'var(--gray-400)' }}>
              Powered by Claude AI • EmpowerHub Official Assistant
            </div>
          </div>
        )}
      </div>
    </>
  );
}
