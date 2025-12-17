// src/pages/AdvancedReports.jsx
import { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { getAdvancedReport, exportReport } from '../services/reports';
import './AdvancedReports.css';

const COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#F44336', '#9C27B0', '#00BCD4'];

function AdvancedReports() {
  const [reportType, setReportType] = useState('financial');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadReport();
  }, [reportType, dateRange]);

  async function loadReport() {
    setLoading(true);
    try {
      const result = await getAdvancedReport(reportType, dateRange.start, dateRange.end);
      setData(result);
    } catch (error) {
      console.error('Error loading report:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleExport(format) {
    setExporting(true);
    try {
      await exportReport(reportType, format, dateRange.start, dateRange.end);
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Error al exportar el reporte');
    } finally {
      setExporting(false);
    }
  }

  const reportTypes = [
    { value: 'financial', label: '💰 Financiero', icon: '💰' },
    { value: 'security', label: '🛡️ Seguridad', icon: '🛡️' },
    { value: 'maintenance', label: '🛠️ Mantenimiento', icon: '🛠️' },
    { value: 'occupancy', label: '📊 Ocupación', icon: '📊' }
  ];

  return (
    <div className="advanced-reports">
      <div className="reports-header">
        <h1>📊 Reportes Avanzados</h1>
        <p>Análisis detallado con estadísticas y gráficos interactivos</p>
      </div>

      {/* Controles */}
      <div className="reports-controls">
        <div className="control-group">
          <label>Tipo de Reporte:</label>
          <div className="report-type-buttons">
            {reportTypes.map(type => (
              <button
                key={type.value}
                className={`type-btn ${reportType === type.value ? 'active' : ''}`}
                onClick={() => setReportType(type.value)}
              >
                <span className="type-icon">{type.icon}</span>
                <span>{type.label.replace(type.icon, '').trim()}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label>Rango de Fechas:</label>
          <div className="date-inputs">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
            <span>hasta</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
          </div>
        </div>

        <div className="control-group">
          <label>Exportar:</label>
          <div className="export-buttons">
            <button
              onClick={() => handleExport('pdf')}
              disabled={exporting || !data}
              className="export-btn pdf"
            >
              📄 PDF
            </button>
            <button
              onClick={() => handleExport('excel')}
              disabled={exporting || !data}
              className="export-btn excel"
            >
              📊 Excel
            </button>
            <button
              onClick={() => handleExport('csv')}
              disabled={exporting || !data}
              className="export-btn csv"
            >
              📋 CSV
            </button>
          </div>
        </div>
      </div>

      {/* Contenido del reporte */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Cargando reporte...</p>
        </div>
      ) : data ? (
        <div className="report-content">
          {reportType === 'financial' && <FinancialReport data={data} />}
          {reportType === 'security' && <SecurityReport data={data} />}
          {reportType === 'maintenance' && <MaintenanceReport data={data} />}
          {reportType === 'occupancy' && <OccupancyReport data={data} />}
        </div>
      ) : (
        <div className="empty-state">
          <p>No hay datos disponibles para el período seleccionado</p>
        </div>
      )}
    </div>
  );
}

// Componente de Reporte Financiero
function FinancialReport({ data }) {
  return (
    <div className="report-section">
      <h2>💰 Reporte Financiero</h2>
      
      {/* KPIs */}
      <div className="kpis-grid">
        <div className="kpi-card">
          <div className="kpi-icon">💵</div>
          <div className="kpi-content">
            <span className="kpi-label">Total Emitido</span>
            <span className="kpi-value">${data.summary.total_issued.toLocaleString()}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">✅</div>
          <div className="kpi-content">
            <span className="kpi-label">Total Cobrado</span>
            <span className="kpi-value">${data.summary.total_paid.toLocaleString()}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">⏳</div>
          <div className="kpi-content">
            <span className="kpi-label">Pendiente</span>
            <span className="kpi-value">${data.summary.total_pending.toLocaleString()}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">📈</div>
          <div className="kpi-content">
            <span className="kpi-label">Tasa de Cobranza</span>
            <span className="kpi-value">{data.summary.collection_rate}%</span>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="charts-grid">
        {/* Ingresos por mes */}
        <div className="chart-card">
          <h3>Ingresos por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.income_by_month}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
              <Legend />
              <Line type="monotone" dataKey="total" stroke="#4CAF50" strokeWidth={2} name="Ingresos" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Cuotas por estado */}
        <div className="chart-card">
          <h3>Cuotas por Estado</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.fees_by_status}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {data.fees_by_status.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Unidades morosas */}
        {data.delinquent_units && data.delinquent_units.length > 0 && (
          <div className="chart-card full-width">
            <h3>Top 10 Unidades Morosas</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.delinquent_units}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="unit" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="debt" fill="#F44336" name="Deuda" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Métodos de pago */}
        {data.payment_methods && data.payment_methods.length > 0 && (
          <div className="chart-card">
            <h3>Métodos de Pago</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.payment_methods}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="method" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="total" fill="#2196F3" name="Total" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

// Componente de Reporte de Seguridad
function SecurityReport({ data }) {
  return (
    <div className="report-section">
      <h2>🛡️ Reporte de Seguridad</h2>
      
      {/* KPIs */}
      <div className="kpis-grid">
        <div className="kpi-card">
          <div className="kpi-icon">🚨</div>
          <div className="kpi-content">
            <span className="kpi-label">Total Incidentes</span>
            <span className="kpi-value">{data.summary.total_incidents}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">🚫</div>
          <div className="kpi-content">
            <span className="kpi-label">Accesos No Autorizados</span>
            <span className="kpi-value">{data.summary.unauthorized_access}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">🤖</div>
          <div className="kpi-content">
            <span className="kpi-label">Detecciones IA</span>
            <span className="kpi-value">{data.summary.ai_detections}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">⏱️</div>
          <div className="kpi-content">
            <span className="kpi-label">Tiempo Respuesta Promedio</span>
            <span className="kpi-value">{data.summary.avg_response_time_hours}h</span>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="charts-grid">
        {/* Incidentes por tipo */}
        <div className="chart-card">
          <h3>Incidentes por Tipo</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.incidents_by_type}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#F44336" name="Cantidad" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Incidentes por severidad */}
        <div className="chart-card">
          <h3>Incidentes por Severidad</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.incidents_by_severity}
                dataKey="count"
                nameKey="severity"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {data.incidents_by_severity.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Visitantes por día */}
        <div className="chart-card full-width">
          <h3>Visitantes por Día</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.visitors_by_day}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#2196F3" strokeWidth={2} name="Visitantes" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// Componente de Reporte de Mantenimiento
function MaintenanceReport({ data }) {
  return (
    <div className="report-section">
      <h2>🛠️ Reporte de Mantenimiento</h2>
      
      {/* KPIs */}
      <div className="kpis-grid">
        <div className="kpi-card">
          <div className="kpi-icon">📝</div>
          <div className="kpi-content">
            <span className="kpi-label">Total Solicitudes</span>
            <span className="kpi-value">{data.summary.total_requests}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">✅</div>
          <div className="kpi-content">
            <span className="kpi-label">Completadas</span>
            <span className="kpi-value">{data.summary.completed}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">⏱️</div>
          <div className="kpi-content">
            <span className="kpi-label">Tiempo Promedio Resolución</span>
            <span className="kpi-value">{data.summary.avg_resolution_days} días</span>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="charts-grid">
        {/* Solicitudes por estado */}
        <div className="chart-card">
          <h3>Solicitudes por Estado</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.requests_by_status}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {data.requests_by_status.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Solicitudes por prioridad */}
        <div className="chart-card">
          <h3>Solicitudes por Prioridad</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.requests_by_priority}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="priority" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#FF9800" name="Cantidad" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Solicitudes por mes */}
        <div className="chart-card full-width">
          <h3>Solicitudes por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.requests_by_month}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#4CAF50" strokeWidth={2} name="Solicitudes" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// Componente de Reporte de Ocupación
function OccupancyReport({ data }) {
  return (
    <div className="report-section">
      <h2>📊 Reporte de Ocupación</h2>
      
      {/* KPIs */}
      <div className="kpis-grid">
        <div className="kpi-card">
          <div className="kpi-icon">📅</div>
          <div className="kpi-content">
            <span className="kpi-label">Total Reservas</span>
            <span className="kpi-value">{data.summary.total_reservations}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">🏢</div>
          <div className="kpi-content">
            <span className="kpi-label">Áreas Activas</span>
            <span className="kpi-value">{data.summary.active_areas}</span>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="charts-grid">
        {/* Reservas por área */}
        <div className="chart-card">
          <h3>Reservas por Área</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.reservations_by_area}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="area" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#9C27B0" name="Reservas" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Reservas por mes */}
        <div className="chart-card">
          <h3>Reservas por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.reservations_by_month}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#00BCD4" strokeWidth={2} name="Reservas" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Uso de áreas */}
        {data.areas_usage && data.areas_usage.length > 0 && (
          <div className="chart-card full-width">
            <h3>Uso de Áreas Comunes</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.areas_usage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="area" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="reservations" fill="#4CAF50" name="Reservas" />
                <Bar dataKey="capacity" fill="#E0E0E0" name="Capacidad" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdvancedReports;
