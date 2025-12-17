import { useEffect, useState } from "react";
import { getActivityLog } from "../services/log";
import './ActivityLog.css';

export default function ActivityLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(""); // 👈 Nuevo: Estado para el filtro de búsqueda
  const [currentPage, setCurrentPage] = useState(1); // 👈 Nuevo: Estado para la página actual
  const [nextPage, setNextPage] = useState(null); // 👈 Nuevo: URL de la siguiente página
  const [prevPage, setPrevPage] = useState(null); // 👈 Nuevo: URL de la página anterior
  const pageSize = 10; // Tamaño de página fijo

  // 👈 Nuevo: Función para cargar los datos con filtros y paginación
  async function loadData(page = currentPage, search = q) {
    setLoading(true);
    try {
      const params = { page, search, page_size: pageSize };
      const data = await getActivityLog(params);
      setLogs(data.results || data);
      setNextPage(data.next);
      setPrevPage(data.previous);
    } catch (err) {
      console.error("Failed to fetch logs:", err);
    } finally {
      setLoading(false);
    }
  }

  // 👈 Carga inicial de datos y cada vez que cambian los filtros
  useEffect(() => {
    loadData(1, q);
  }, [q]);

  // 👈 Manejadores de paginación
  const handleNext = () => {
    if (nextPage) {
      const url = new URL(nextPage);
      const newPage = url.searchParams.get('page');
      setCurrentPage(Number(newPage));
      loadData(newPage);
    }
  };

  const handlePrev = () => {
    if (prevPage) {
      const url = new URL(prevPage);
      const newPage = url.searchParams.get('page');
      setCurrentPage(Number(newPage));
      loadData(newPage);
    }
 //   else {
      // Manejar el caso de la primera página
  //    setCurrentPage(1);
  //    loadData(1);
   // }
  };


  return (
    <div className="activity-log-page">
      <div className="activity-log-header">
        <h1>Bitácora de Actividad del Sistema</h1>
        <p className="activity-log-subtitle">
          Registro completo de todas las acciones realizadas por los usuarios
        </p>
      </div>
      
      <div className="activity-log-controls">
        <input 
          className="activity-log-search"
          placeholder="Buscar por usuario, acción, IP o detalles..." 
          value={q} 
          onChange={(e) => setQ(e.target.value)} 
        />
        <div className="activity-log-pagination">
          <button 
            className="activity-log-btn" 
            onClick={handlePrev} 
            disabled={!prevPage || loading}
          >
            ← Anterior
          </button>
          <button 
            className="activity-log-btn" 
            onClick={handleNext} 
            disabled={!nextPage || loading}
          >
            Siguiente →
          </button>
        </div>
      </div>
      
      {loading ? (
        <div className="log-loading">Cargando bitácora...</div>
      ) : (
        <table className="activity-log-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Acción</th>
              <th>Dirección IP</th>
              <th>Navegador</th>
              <th>Fecha y Hora</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => {
              // Determinar el tipo de badge según la acción
              let badgeClass = '';
              if (log.action.includes('LOGIN')) badgeClass = 'login';
              else if (log.action === 'USER_LOGOUT_MANUAL') badgeClass = 'logout';
              else if (log.action === 'USER_LOGOUT_EXPIRED') badgeClass = 'logout-expired';
              else if (log.action === 'CREATE' || log.action.includes('CREATED')) badgeClass = 'create';
              else if (log.action === 'UPDATE' || log.action.includes('UPDATED')) badgeClass = 'update';
              else if (log.action === 'DELETE') badgeClass = 'delete';
              else if (log.action.includes('AI_')) badgeClass = 'ai';
              else if (log.action.includes('SECURITY')) badgeClass = 'security';
              
              return (
                <tr key={log.id}>
                  <td>
                    <div className="log-user-name">
                      {log.user_full_name || log.user_username}
                    </div>
                    <div className="log-username">@{log.user_username}</div>
                  </td>
                  <td>
                    <div className="log-action-title">
                      <span className={`action-badge ${badgeClass}`}>
                        {log.action_display || log.action.replace(/_/g, ' ')}
                      </span>
                    </div>
                    {log.description && (
                      <div className="log-action-description">
                        {log.description}
                      </div>
                    )}
                    {log.path && (
                      <div className="log-action-path">
                        {log.method} {log.path}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="log-ip-badge">
                      {log.ip_address || 'N/A'}
                    </span>
                  </td>
                  <td>
                    <div className="log-user-agent" title={log.user_agent}>
                      {log.user_agent ? log.user_agent.substring(0, 50) + '...' : 'N/A'}
                    </div>
                  </td>
                  <td className="log-timestamp">
                    {new Date(log.timestamp).toLocaleString('es-ES', {
                      year: 'numeric',
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </td>
                </tr>
              );
            })}
            {!logs.length && (
              <tr>
                <td colSpan="5" className="log-empty-state">
                  No hay registros en la bitácora.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}