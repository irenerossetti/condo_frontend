// src/pages/Visitors.jsx
import React, { useState, useEffect } from 'react';
import { getVisitors, registerVisitorWithAI, registerVisitorExit } from '../services/ai';
import { getUnits } from '../services/units';
import ImageUploader from '../components/ImageUploader';
import toast from 'react-hot-toast';
import './Visitors.css';

const Visitors = () => {
  const [visitors, setVisitors] = useState([]);
  const [units, setUnits] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('active'); // 'active' o 'all'
  const [formData, setFormData] = useState({
    photo: null,
    unit_id: '',
    full_name: '',
    document_id: ''
  });

  useEffect(() => {
    loadVisitors();
    loadUnits();
  }, [activeTab]);

  const loadVisitors = async () => {
    try {
      const data = await getVisitors(activeTab === 'active');
      setVisitors(data.results || data);
    } catch (error) {
      toast.error('Error al cargar visitantes');
      console.error(error);
    }
  };

  const loadUnits = async () => {
    try {
      const data = await getUnits();
      setUnits(data.results || data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.photo || !formData.unit_id || !formData.full_name) {
      toast.error('Por favor completa todos los campos requeridos');
      return;
    }

    setLoading(true);

    try {
      const result = await registerVisitorWithAI(
        formData.photo,
        formData.unit_id,
        formData.full_name,
        formData.document_id
      );

      toast.success('✅ Visitante registrado correctamente');
      
      // Mostrar análisis de IA
      if (result.ai_analysis && result.ai_analysis.descripcion) {
        toast.success(`🤖 IA: ${result.ai_analysis.descripcion}`, { duration: 5000 });
      }

      setShowForm(false);
      setFormData({ photo: null, unit_id: '', full_name: '', document_id: '' });
      loadVisitors();
    } catch (error) {
      toast.error('Error al registrar visitante');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleExit = async (visitorId, visitorName) => {
    if (!confirm(`¿Registrar salida de ${visitorName}?`)) return;

    try {
      await registerVisitorExit(visitorId);
      toast.success('✅ Salida registrada');
      loadVisitors();
    } catch (error) {
      toast.error('Error al registrar salida');
      console.error(error);
    }
  };

  const formatDuration = (entryTime, exitTime) => {
    const entry = new Date(entryTime);
    const exit = exitTime ? new Date(exitTime) : new Date();
    const diff = exit - entry;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="visitors-page">
      <div className="page-header">
        <div>
          <h1>🚶 Gestión de Visitantes</h1>
          <p className="page-subtitle">Registro automático con Inteligencia Artificial</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="btn-primary"
        >
          {showForm ? '✕ Cancelar' : '+ Nuevo Visitante'}
        </button>
      </div>

      {showForm && (
        <div className="visitor-form-card">
          <h2>📝 Registrar Visitante con IA</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-col-full">
                <ImageUploader
                  onImageSelect={(file) => setFormData({ ...formData, photo: file })}
                  label="Foto del visitante *"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Nombre completo *</label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Ej: Juan Pérez"
                  required
                />
              </div>

              <div className="form-group">
                <label>Documento de identidad</label>
                <input
                  type="text"
                  value={formData.document_id}
                  onChange={(e) => setFormData({ ...formData, document_id: e.target.value })}
                  placeholder="Ej: 12345678"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Unidad a visitar *</label>
                <select
                  value={formData.unit_id}
                  onChange={(e) => setFormData({ ...formData, unit_id: e.target.value })}
                  required
                >
                  <option value="">Seleccionar unidad...</option>
                  {units.map(unit => (
                    <option key={unit.id} value={unit.id}>
                      {unit.code} - {unit.owner_full_name || unit.owner_username}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={loading} className="btn-submit">
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Registrando...
                  </>
                ) : (
                  '✓ Registrar con IA'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="visitors-content">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'active' ? 'active' : ''}`}
            onClick={() => setActiveTab('active')}
          >
            🟢 Activos
          </button>
          <button
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            📋 Todos
          </button>
        </div>

        <div className="visitors-stats">
          <div className="stat-card">
            <span className="stat-value">{visitors.length}</span>
            <span className="stat-label">
              {activeTab === 'active' ? 'Visitantes Activos' : 'Total Visitantes'}
            </span>
          </div>
        </div>

        {visitors.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🚶</span>
            <p>No hay visitantes {activeTab === 'active' ? 'activos' : 'registrados'}</p>
          </div>
        ) : (
          <div className="visitors-grid">
            {visitors.map(visitor => (
              <div key={visitor.id} className="visitor-card">
                {visitor.photo && (
                  <div className="visitor-photo">
                    <img src={visitor.photo} alt={visitor.full_name} />
                  </div>
                )}
                
                <div className="visitor-info">
                  <h3>{visitor.full_name}</h3>
                  
                  <div className="info-row">
                    <span className="info-label">🏢 Unidad:</span>
                    <span className="info-value">{visitor.unit_code}</span>
                  </div>
                  
                  <div className="info-row">
                    <span className="info-label">🕐 Entrada:</span>
                    <span className="info-value">
                      {new Date(visitor.entry_time).toLocaleString()}
                    </span>
                  </div>
                  
                  {visitor.exit_time ? (
                    <>
                      <div className="info-row">
                        <span className="info-label">🕐 Salida:</span>
                        <span className="info-value">
                          {new Date(visitor.exit_time).toLocaleString()}
                        </span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">⏱️ Duración:</span>
                        <span className="info-value">
                          {formatDuration(visitor.entry_time, visitor.exit_time)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="info-row">
                      <span className="info-label">⏱️ Tiempo:</span>
                      <span className="info-value">
                        {formatDuration(visitor.entry_time, null)}
                      </span>
                    </div>
                  )}
                  
                  {visitor.document_id && (
                    <div className="info-row">
                      <span className="info-label">🆔 Documento:</span>
                      <span className="info-value">{visitor.document_id}</span>
                    </div>
                  )}
                  
                  {visitor.notes && (
                    <div className="ai-notes">
                      <span className="ai-icon">🤖</span>
                      <span className="ai-text">{visitor.notes}</span>
                    </div>
                  )}
                </div>
                
                {!visitor.exit_time && (
                  <div className="visitor-actions">
                    <button 
                      onClick={() => handleExit(visitor.id, visitor.full_name)} 
                      className="btn-exit"
                    >
                      ✓ Registrar Salida
                    </button>
                  </div>
                )}
                
                {visitor.exit_time && (
                  <div className="visitor-status completed">
                    ✓ Visita completada
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Visitors;
