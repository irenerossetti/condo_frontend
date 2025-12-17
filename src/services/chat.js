// src/services/chat.js
import api from '../api';

// Conversaciones
export const listConversations = async () => {
  const response = await api.get('/conversations/');
  return response.data;
};

export const getConversation = async (id) => {
  const response = await api.get(`/conversations/${id}/`);
  return response.data;
};

export const createConversation = async (data) => {
  const response = await api.post('/conversations/', data);
  return response.data;
};

export const updateConversation = async (id, data) => {
  const response = await api.patch(`/conversations/${id}/`, data);
  return response.data;
};

// Mensajes
export const listMessages = async (conversationId, params = {}) => {
  const response = await api.get(`/conversations/${conversationId}/messages/`, { params });
  return response.data;
};

export const sendMessage = async (conversationId, data) => {
  const response = await api.post(`/conversations/${conversationId}/messages/`, data);
  return response.data;
};

export const markMessageAsRead = async (conversationId, messageId) => {
  const response = await api.post(`/conversations/${conversationId}/messages/${messageId}/mark_as_read/`);
  return response.data;
};

export const markAllAsRead = async (conversationId) => {
  const response = await api.post(`/conversations/${conversationId}/mark_all_as_read/`);
  return response.data;
};
