import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { chatAPI } from '../utils/api';
import './Chat.css';

const WS_URL = import.meta.env.VITE_API_URL?.replace('http', 'ws') || 'ws://localhost:3000';

function Chat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [ws, setWs] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchConversations();
      connectWebSocket();
    }

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [user]);

  useEffect(() => {
    if (currentConversation) {
      fetchMessages(currentConversation.id);
    }
  }, [currentConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const connectWebSocket = () => {
    const socket = new WebSocket(`${WS_URL}/ws?userId=${user.id}`);

    socket.onopen = () => {
      console.log('WebSocket connected');
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'message') {
        setMessages((prev) => [...prev, data.data]);
      }
    };

    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    socket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    setWs(socket);
  };

  const fetchConversations = async () => {
    try {
      const response = await chatAPI.getConversations(user.id);
      setConversations(response.data.conversations);

      if (response.data.conversations.length > 0 && !currentConversation) {
        setCurrentConversation(response.data.conversations[0]);
      }
    } catch (err) {
      console.error('Failed to fetch conversations');
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const response = await chatAPI.getMessages(conversationId);
      setMessages(response.data.messages);
    } catch (err) {
      console.error('Failed to fetch messages');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentConversation) return;

    try {
      const response = await chatAPI.sendMessage({
        conversationId: currentConversation.id,
        senderId: user.id,
        senderType: 'customer',
        content: newMessage
      });

      setMessages([...messages, response.data]);
      setNewMessage('');

      // Send via WebSocket for real-time delivery
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'message',
          recipientId: currentConversation.support_id,
          message: response.data
        }));
      }
    } catch (err) {
      alert('Failed to send message');
    }
  };

  const createNewConversation = async () => {
    try {
      const response = await chatAPI.createConversation({ userId: user.id });
      setConversations([response.data, ...conversations]);
      setCurrentConversation(response.data);
    } catch (err) {
      alert('Failed to create conversation');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="chat-page container">
      <h1>Chat Support</h1>

      <div className="chat-container card">
        <div className="conversations-sidebar">
          <button onClick={createNewConversation} className="btn-primary">
            New Conversation
          </button>

          <div className="conversations-list">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={`conversation-item ${currentConversation?.id === conv.id ? 'active' : ''}`}
                onClick={() => setCurrentConversation(conv)}
              >
                <p className="conversation-preview">
                  {conv.last_message || 'No messages yet'}
                </p>
                <p className="conversation-time">
                  {conv.last_message_time && new Date(conv.last_message_time).toLocaleDateString()}
                </p>
                {conv.unread_count > 0 && (
                  <span className="unread-badge">{conv.unread_count}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="chat-main">
          {currentConversation ? (
            <>
              <div className="messages-container">
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`message ${msg.sender_id === user.id ? 'sent' : 'received'}`}
                  >
                    <p>{msg.content}</p>
                    <span className="message-time">
                      {new Date(msg.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="message-input-form">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                />
                <button type="submit" className="btn-primary">Send</button>
              </form>
            </>
          ) : (
            <div className="no-conversation">
              <p>Select a conversation or start a new one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Chat;
