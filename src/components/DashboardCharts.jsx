// src/components/DashboardCharts.jsx
import React from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#F44336', '#9C27B0', '#00BCD4'];

// Gráfica de Ingresos vs Gastos (Líneas)
export function FinancialChart({ data }) {
  if (!data || data.length === 0) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#999' }}>
      No hay datos financieros disponibles
    </div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
        <Legend />
        <Line 
          type="monotone" 
          dataKey="income" 
          stroke="#4CAF50" 
          strokeWidth={2}
          name="Ingresos"
        />
        <Line 
          type="monotone" 
          dataKey="expenses" 
          stroke="#F44336" 
          strokeWidth={2}
          name="Gastos"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// Gráfica de Cuotas por Estado (Barras)
export function FeesStatusChart({ data }) {
  if (!data || data.length === 0) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#999' }}>
      No hay datos de cuotas disponibles
    </div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="status" />
        <YAxis />
        <Tooltip formatter={(value) => `${value} cuotas`} />
        <Legend />
        <Bar dataKey="count" fill="#2196F3" name="Cantidad de Cuotas" />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Gráfica de Distribución de Usuarios (Pie)
export function UsersDistributionChart({ data }) {
  if (!data || data.length === 0) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#999' }}>
      No hay datos de usuarios disponibles
    </div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

// Gráfica de Mantenimiento por Categoría (Barras horizontales)
export function MaintenanceChart({ data }) {
  if (!data || data.length === 0) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#999' }}>
      No hay datos de mantenimiento disponibles
    </div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" />
        <YAxis dataKey="category" type="category" width={100} />
        <Tooltip />
        <Legend />
        <Bar dataKey="count" fill="#FF9800" name="Solicitudes" />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Gráfica de Visitantes por Mes (Área)
export function VisitorsChart({ data }) {
  if (!data || data.length === 0) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#999' }}>
      No hay datos de visitantes disponibles
    </div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line 
          type="monotone" 
          dataKey="visitors" 
          stroke="#9C27B0" 
          strokeWidth={2}
          name="Visitantes"
          fill="#9C27B0"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// Gráfica de Incidentes de Seguridad (Barras)
export function SecurityIncidentsChart({ data }) {
  if (!data || data.length === 0) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#999' }}>
      No hay datos de incidentes disponibles
    </div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="type" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="count" fill="#F44336" name="Incidentes" />
      </BarChart>
    </ResponsiveContainer>
  );
}
