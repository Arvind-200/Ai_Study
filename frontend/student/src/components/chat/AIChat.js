import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { chatsAPI } from '../../services/api';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { FiSend, FiPlus, FiTrash2, FiEdit2, FiSearch, FiCheck, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

// Code highlighting component for markdown
const CodeBlock = ({ className, children }) => {
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : '';
  return (
    <SyntaxHighlighter style={oneDark} language={language || 'text'} PreTag="div">
      {String(children).replace(/\n$/, '')}
    </SyntaxHighlighter>
  );
};

const AIChat = () => {
  const { chatId } = useParams();
  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingChat, setEditingChat] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load chat list
  useEffect(() => {
    loadChats();
  }, []);

  // Load specific chat when chatId changes
  useEffect(() => {
    if (chatId) {
      loadChat(chatId);
    }
  }, [chatId]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentChat?.messages]);

  // Focus input after message sent
  useEffect(() => {
    if (!loading) inputRef.current?.focus();
  }, [loading]);

  const loadChats = useCallback(async () => {
    try {
      const { data } = await chatsAPI.getAll();
      setChats(data);
    } catch (err) {
      toast.error('Failed to load chats');
    }
  }, []);

  const loadChat = useCallback(async (id) => {
    try {
      const { data } = await chatsAPI.get(id);
      setCurrentChat(data);
    } catch (err) {
      toast.error('Failed to load chat');
    }
  }, []);

  const createChat = useCallback(async () => {
    try {
      const { data } = await chatsAPI.create();
      setChats(prev => [data, ...prev]);
      setCurrentChat(data);
      toast.success('New chat created');
    } catch (err) {
      toast.error('Failed to create chat');
    }
  }, []);

  const sendMessage = useCallback(async () => {
    if (!message.trim()) return;
    if (!currentChat) {
      // Auto-create chat if none selected
      await createChat();
    }
    const chatIdToUse = currentChat?._id || chats[0]?._id;
    if (!chatIdToUse) return;

    const userMessage = message;
    setMessage('');
    setLoading(true);

    // Optimistically add user message
    setCurrentChat(prev => prev ? {
      ...prev,
      messages: [...prev.messages, { role: 'user', content: userMessage }]
    } : prev);

    try {
      const { data } = await chatsAPI.sendMessage(chatIdToUse, { message: userMessage });
      setCurrentChat(data.chat);
      loadChats(); // Refresh sidebar
    } catch (err) {
      toast.error('Failed to send message');
      setCurrentChat(prev => prev ? {
        ...prev,
        messages: prev.messages.slice(0, -1)
      } : prev);
    } finally {
      setLoading(false);
    }
  }, [message, currentChat, chats, createChat, loadChats]);

  const deleteChat = useCallback(async (id) => {
    try {
      await chatsAPI.delete(id);
      setChats(prev => prev.filter(c => c._id !== id));
      if (currentChat?._id === id) setCurrentChat(null);
      toast.success('Chat deleted');
    } catch (err) {
      toast.error('Failed to delete chat');
    }
  }, [currentChat]);

  const renameChat = useCallback(async (id) => {
    try {
      const { data } = await chatsAPI.rename(id, { title: editTitle });
      setChats(prev => prev.map(c => c._id === id ? { ...c, title: editTitle } : c));
      if (currentChat?._id === id) setCurrentChat(prev => ({ ...prev, title: editTitle }));
      setEditingChat(null);
      toast.success('Chat renamed');
    } catch (err) {
      toast.error('Failed to rename chat');
    }
  }, [editTitle, currentChat]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Filter chats by search
  const filteredChats = chats.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="chat-container animate-fade-in">
      {/* Chat Sidebar */}
      <div className="chat-sidebar glass">
        <div style={{ padding: 16, borderBottom: '1px solid var(--border-color)' }}>
          <button className="btn btn-primary btn-sm" style={{ width: '100%', marginBottom: 8 }} onClick={createChat}>
            <FiPlus size={16} /> New Chat
          </button>
          <div style={{ position: 'relative' }}>
            <FiSearch size={14} style={{ position: 'absolute', left: 12, top: 10, color: 'var(--text-muted)' }} />
            <input
              type="text" className="form-input" style={{ paddingLeft: 32 }}
              placeholder="Search chats..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
          {filteredChats.length === 0 && (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>
              {searchQuery ? 'No chats found' : 'No chats yet'}
            </div>
          )}
          {filteredChats.map(chat => (
            <div
              key={chat._id}
              onClick={() => loadChat(chat._id)}
              className={`card`}
              style={{
                padding: '10px 12px', marginBottom: 4, cursor: 'pointer',
                borderColor: currentChat?._id === chat._id ? 'var(--accent)' : 'transparent',
                fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}
            >
              {editingChat === chat._id ? (
                <div style={{ display: 'flex', gap: 4, flex: 1 }} onClick={e => e.stopPropagation()}>
                  <input
                    type="text" className="form-input" style={{ fontSize: 12, padding: '4px 8px' }}
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    autoFocus
                  />
                  <button className="btn btn-icon btn-ghost" style={{ padding: 4 }} onClick={() => renameChat(chat._id)}>
                    <FiCheck size={14} />
                  </button>
                  <button className="btn btn-icon btn-ghost" style={{ padding: 4 }} onClick={() => setEditingChat(null)}>
                    <FiX size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <span style={{
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1
                  }}>{chat.title}</span>
                  <div style={{ display: 'flex', gap: 2 }}>
                    <button className="btn btn-icon btn-ghost" style={{ padding: 4 }}
                      onClick={e => { e.stopPropagation(); setEditingChat(chat._id); setEditTitle(chat.title); }}>
                      <FiEdit2 size={12} />
                    </button>
                    <button className="btn btn-icon btn-ghost" style={{ padding: 4, color: 'var(--danger)' }}
                      onClick={e => { e.stopPropagation(); deleteChat(chat._id); }}>
                      <FiTrash2 size={12} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Chat Main */}
      <div className="chat-main glass" style={{ display: 'flex', flexDirection: 'column' }}>
        {currentChat ? (
          <>
            <div style={{
              padding: '12px 20px', borderBottom: '1px solid var(--border-color)',
              fontSize: 14, fontWeight: 600
            }}>
              {currentChat.title}
            </div>

            <div className="chat-messages">
              {currentChat.messages?.length === 0 && (
                <div className="empty-state" style={{ padding: 60 }}>
                  <div className="empty-state-icon">💬</div>
                  <h3>Start a conversation</h3>
                  <p>Ask anything about your studies. I'm here to help!</p>
                </div>
              )}
              {currentChat.messages?.map((msg, idx) => (
                <div key={idx} className={`chat-message ${msg.role}`}>
                  <div className="message-avatar">
                    {msg.role === 'user' ? 'U' : 'AI'}
                  </div>
                  <div className="message-content">
                    {msg.role === 'assistant' ? (
                      <ReactMarkdown components={{ code: CodeBlock }}>
                        {msg.content}
                      </ReactMarkdown>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="chat-message assistant">
                  <div className="message-avatar">AI</div>
                  <div className="typing-indicator">
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area" style={{ borderTop: '1px solid var(--border-color)' }}>
              <textarea
                ref={inputRef}
                className="chat-input"
                placeholder="Type your message... (Shift+Enter for new line)"
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={loading}
              />
              <button className="btn btn-primary" onClick={sendMessage} disabled={loading || !message.trim()}>
                <FiSend size={18} />
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="empty-state-icon" style={{ fontSize: 64 }}>🤖</div>
            <h2 style={{ fontSize: 22, marginBottom: 8 }}>AI Study Assistant</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: 400, margin: '0 auto' }}>
              Select a chat or create a new one to start learning with AI.
              Ask questions, get explanations, and master your subjects.
            </p>
            <div style={{ marginTop: 20 }}>
              <button className="btn btn-primary" onClick={createChat}>
                <FiPlus size={16} /> New Chat
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIChat;
