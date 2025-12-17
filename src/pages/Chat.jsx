// src/pages/Chat.jsx
import { useEffect, useState, useRef } from 'react';
import { listConversations, listMessages, sendMessage as sendMessageAPI, markAllAsRead } from '../services/chat';
import { useWebSocket } from '../hooks/useWebSocket';
import './Chat.css';

function Chat() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Obtener token para WebSocket
  const token = localStorage.getItem('access');
  const wsUrl = selectedConversation && token
    ? `ws://localhost:8002/ws/chat/${selectedConversation.id}/?token=${token}`
    : null;

  // WebSocket connection
  const { isConnected, lastMessage, sendMessage: sendWsMessage } = useWebSocket(wsUrl, {
    onMessage: handleWebSocketMessage,
  });

  function handleWebSocketMessage(data) {
    console.log('WebSocket message:', data);

    switch (data.type) {
      case 'message.new':
        setMessages((prev) => [...prev, data.data]);
        scrollToBottom();
        break;

      case 'typing.start':
        setTypingUsers((prev) => new Set(prev).add(data.data.username));
        break;

      case 'typing.stop':
        setTypingUsers((prev) => {
          const newSet = new Set(prev);
          newSet.delete(data.data.username);
          return newSet;
        });
        break;

      case 'message.read':
        // Actualizar estado de lectura
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === data.data.message_id ? { ...msg, is_read: true } : msg
          )
        );
        break;

      case 'user.online':
      case 'user.offline':
        // Actualizar estado de usuarios
        break;

      case 'error':
        console.error('WebSocket error:', data.data);
        break;

      default:
        console.log('Unknown message type:', data.type);
    }
  }

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
      markAllAsRead(selectedConversation.id).catch(console.error);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  async function loadConversations() {
    try {
      const data = await listConversations();
      setConversations(data.results || data);
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadMessages(conversationId) {
    try {
      const data = await listMessages(conversationId);
      setMessages(data.results || data);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  }

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!messageText.trim() || !selectedConversation || sending) return;

    setSending(true);
    try {
      // Enviar por WebSocket si está conectado
      if (isConnected) {
        sendWsMessage({
          type: 'message.send',
          data: {
            text: messageText,
            type: 'TEXT',
          },
        });
      } else {
        // Fallback a API REST
        await sendMessageAPI(selectedConversation.id, {
          text: messageText,
          type: 'TEXT',
        });
        await loadMessages(selectedConversation.id);
      }

      setMessageText('');
      stopTyping();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Error al enviar el mensaje');
    } finally {
      setSending(false);
    }
  }

  function handleTyping() {
    if (!isConnected) return;

    // Enviar evento de typing.start
    sendWsMessage({ type: 'typing.start' });

    // Cancelar timeout anterior
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Enviar typing.stop después de 2 segundos de inactividad
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 2000);
  }

  function stopTyping() {
    if (isConnected) {
      sendWsMessage({ type: 'typing.stop' });
    }
  }

  function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }

  function getInitials(name) {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  const currentUserId = JSON.parse(localStorage.getItem('user') || '{}').id;

  if (loading) {
    return <div>Cargando conversaciones...</div>;
  }

  return (
    <div className="chat-container">
      {/* Sidebar de conversaciones */}
      <div className="conversations-sidebar">
        <div className="conversations-header">
          <h2>💬 Mensajes</h2>
        </div>

        <div className="conversations-list">
          {conversations.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
              No hay conversaciones
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={`conversation-item ${
                  selectedConversation?.id === conv.id ? 'active' : ''
                }`}
                onClick={() => setSelectedConversation(conv)}
              >
                <div className="conversation-avatar">
                  {getInitials(conv.title || 'Chat')}
                </div>
                <div className="conversation-info">
                  <div className="conversation-title">
                    <span>{conv.title || 'Conversación'}</span>
                    {conv.last_message_at && (
                      <span className="conversation-time">
                        {formatTime(conv.last_message_at)}
                      </span>
                    )}
                  </div>
                  {conv.last_message_preview && (
                    <div className="conversation-preview">
                      {conv.last_message_preview}
                    </div>
                  )}
                  {conv.unread_count > 0 && (
                    <span className="unread-badge">{conv.unread_count}</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Área principal del chat */}
      <div className="chat-main">
        {!selectedConversation ? (
          <div className="empty-state">
            <div className="empty-state-icon">💬</div>
            <h3>Selecciona una conversación</h3>
            <p>Elige una conversación de la lista para comenzar a chatear</p>
          </div>
        ) : (
          <>
            {/* Header del chat */}
            <div className="chat-header">
              <div>
                <h3>{selectedConversation.title || 'Conversación'}</h3>
                <div className={`chat-status ${isConnected ? 'online' : ''}`}>
                  {isConnected ? '🟢 Conectado' : '🔴 Desconectado'}
                </div>
              </div>
            </div>

            {/* Mensajes */}
            <div className="chat-messages">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`message ${
                    msg.sender.id === currentUserId ? 'own' : ''
                  }`}
                >
                  <div className="message-avatar">
                    {getInitials(msg.sender.full_name || msg.sender.username)}
                  </div>
                  <div className="message-content">
                    <div className="message-header">
                      <span className="message-sender">
                        {msg.sender.full_name || msg.sender.username}
                      </span>
                      <span className="message-time">
                        {formatTime(msg.created_at)}
                      </span>
                    </div>
                    <div className="message-text">{msg.text}</div>
                  </div>
                </div>
              ))}

              {typingUsers.size > 0 && (
                <div className="typing-indicator">
                  {Array.from(typingUsers).join(', ')} está escribiendo...
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input de mensaje */}
            <form onSubmit={handleSendMessage} className="chat-input-container">
              <textarea
                className="chat-input"
                placeholder="Escribe un mensaje..."
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                  handleTyping();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                rows={1}
              />
              <button
                type="submit"
                className="send-btn"
                disabled={!messageText.trim() || sending}
              >
                {sending ? '...' : '📤 Enviar'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default Chat;
