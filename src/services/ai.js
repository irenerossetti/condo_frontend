// src/services/ai.js
import { api } from '../api';

// ============================================
// CONTROL DE ACCESO
// ============================================

/**
 * Reconocimiento de placas vehiculares
 */
export const recognizeVehicle = async (imageFile) => {
  const formData = new FormData();
  formData.append('vehicle_image', imageFile);
  
  const response = await api.post('/access-control/recognize-vehicle/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

/**
 * Reconocimiento facial
 */
export const recognizeFace = async (imageFile) => {
  const formData = new FormData();
  formData.append('face_image', imageFile);
  
  const response = await api.post('/ai/recognize-face/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

// ============================================
// VISITANTES
// ============================================

/**
 * Registrar visitante con IA
 */
export const registerVisitorWithAI = async (photo, unitId, fullName, documentId = '') => {
  const formData = new FormData();
  formData.append('visitor_photo', photo);
  formData.append('unit_id', unitId);
  formData.append('full_name', fullName);
  if (documentId) formData.append('document_id', documentId);
  
  const response = await api.post('/ai/register-visitor/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

/**
 * Listar visitantes
 */
export const getVisitors = async (activeOnly = false) => {
  const params = activeOnly ? { active: 1 } : {};
  const response = await api.get('/ai/visitors/', { params });
  return response.data;
};

/**
 * Obtener detalle de visitante
 */
export const getVisitor = async (id) => {
  const response = await api.get(`/ai/visitors/${id}/`);
  return response.data;
};

/**
 * Registrar salida de visitante
 */
export const registerVisitorExit = async (visitorId) => {
  const response = await api.post(`/ai/visitors/${visitorId}/register_exit/`);
  return response.data;
};

// ============================================
// SEGURIDAD E INCIDENTES
// ============================================

/**
 * Detectar anomalías en imagen
 */
export const detectAnomaly = async (imageFile, location = '') => {
  const formData = new FormData();
  formData.append('image', imageFile);
  if (location) formData.append('location', location);
  
  const response = await api.post('/ai/detect-anomaly/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

/**
 * Listar incidentes de seguridad
 */
export const getSecurityIncidents = async (filters = {}) => {
  const response = await api.get('/ai/security-incidents/', { params: filters });
  return response.data;
};

/**
 * Obtener detalle de incidente
 */
export const getSecurityIncident = async (id) => {
  const response = await api.get(`/ai/security-incidents/${id}/`);
  return response.data;
};

/**
 * Resolver incidente
 */
export const resolveIncident = async (incidentId, notes = '') => {
  const response = await api.post(`/ai/security-incidents/${incidentId}/resolve/`, { notes });
  return response.data;
};

/**
 * Crear incidente manual
 */
export const createIncident = async (data) => {
  const formData = new FormData();
  Object.keys(data).forEach(key => {
    if (data[key] !== null && data[key] !== undefined) {
      formData.append(key, data[key]);
    }
  });
  
  const response = await api.post('/ai/security-incidents/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

// ============================================
// ANALÍTICA
// ============================================

/**
 * Predicción de morosidad
 */
export const predictDelinquency = async () => {
  const response = await api.get('/ai/predict-delinquency/');
  return response.data;
};

/**
 * Logs de acceso
 */
export const getAccessLogs = async (filters = {}) => {
  const response = await api.get('/ai/access-logs/', { params: filters });
  return response.data;
};

// ============================================
// ANÁLISIS GENÉRICO
// ============================================

/**
 * Analizar imagen con prompt personalizado
 */
export const analyzeImage = async (imageFile, prompt) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('prompt', prompt);
  
  const response = await api.post('/ai/analyze-image/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export default {
  recognizeVehicle,
  recognizeFace,
  registerVisitorWithAI,
  getVisitors,
  getVisitor,
  registerVisitorExit,
  detectAnomaly,
  getSecurityIncidents,
  getSecurityIncident,
  resolveIncident,
  createIncident,
  predictDelinquency,
  getAccessLogs,
  analyzeImage
};
