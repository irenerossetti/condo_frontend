// src/services/reports.js
import api from '../api';

// Funciones para el Dashboard
export const getDashboardStats = async () => {
  const response = await api.get('/reports/dashboard-stats/');
  return response.data;
};

export const financeReport = async (params) => {
  const response = await api.get('/reports/finance/', { params });
  return response.data;
};

export const occupancyReport = async () => {
  const response = await api.get('/reports/occupancy/');
  return response.data;
};

// Funciones para reportes avanzados
export const getAdvancedReport = async (type, startDate, endDate) => {
  const params = { type };
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  
  const response = await api.get('/reports/advanced/', { params });
  return response.data;
};

export const exportReport = async (type, format, startDate, endDate) => {
  const params = { type, format };
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  
  const response = await api.get('/reports/export/', {
    params,
    responseType: 'blob'
  });
  
  // Crear URL para descargar
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  
  const extension = format === 'pdf' ? 'pdf' : format === 'excel' ? 'xlsx' : 'csv';
  link.setAttribute('download', `reporte_${type}_${new Date().toISOString().split('T')[0]}.${extension}`);
  
  document.body.appendChild(link);
  link.click();
  link.remove();
  
  return true;
};
