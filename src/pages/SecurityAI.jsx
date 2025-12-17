// src/pages/SecurityAI.jsx
import React, { useState, useEffect } from 'react';
import { getSecurityIncidents, detectAnomaly, resolveIncident } from '../services/ai';
import ImageUploader from '../components/ImageUploader';
import toast from 'react-hot-toast';
import './SecurityAI.css';

const SecurityAI = () => {
  const [incidents, setIncidents] = useState([]);
  const [showDetector, setShowDetector] = useState(false);
  const [image, setImage] = useState(null);
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('pending'); // 'pending' o 'all'

  useEffect(() => {
    loadIncidents();
  }, [filter]);

  const loadIncidents = async () => {
    try {
      const filters = filter === 'pending' ? { is_resolved: false } : {};
      const data = await getSecurityIncidents(filters);
      setIncidents(data.results || data);
    } catch (error) {
      toast.error('Error al cargar incidentes');
      console.error(error);
    }
  };

  const handleDetect = async () => {
    if (!image) {
      toast.error('Por favor selecciona una imagen');
      return;
    }

    setLoading(true);

    try {
      const result = await detectAnomaly(image, location);

      if (result.status === 'anomaly_detected') {
        toast.success(`⚠️ Anomalía detectada: ${result.incident_type}`);
        setShowDetector(false);
        setImage(null);
        setLocation('');
        loadIncidents();
      } else {
        toast.success('✅ No se detectaron anomalías');
      }
    } catch (error) {
      toast.error('Error al analizar la imagen');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (incident) => {
    const notes = prompt(`Notas de resolución para: ${incident.incident_type_display}`);
    if (!notes) return;

    try {
      await resolveIncident(incident.id, notes);
      toast.success('✅ Incidente resuelto');
      loadIncidents();
    } catch (error) {
      toast.error('Error al resolver incidente');
      console.error(error);
    }
  };

  const getIncidentIcon = (type) => {
    const icons = {
      'LOOSE_PET': '🐕',
      'PET_WASTE': '💩',
      'WRONG_PARKING': '🚗',
      'UNAUTHORIZED_PERSON': '👤',
      'SUSPICIOUS_BEHAVIOR': '⚠️',
      'UNAUTHORIZED_VEHICLE': '🚙',
      'OTHER': '❗'
    };
    return icons[type] || '❗';
  };

  const getSeverityColor = (confidence) => {
    if (confidence >= 0.8) return 'high';
    if (confidence >= 0.5) return 'medium';
    return 'low';
  };

  return (
    <div className="security-ai-page">
      <div className="page-header">
        <div>
          <h1>🛡️ Seguridad con IA</h1>
          <p className="page-subtitle">Detección automática de anomalías</p>
        </div>
        <button 
          onClick={() => setShowDetector(!showDetector)} 
          className="btn-primary"
        >
          {showDetector ? '✕ Cancelar' : '🔍 Detectar Anomalías'}
        </button>
      </div>

      {showDetector && (
        <div className="detector-card">
          <h2>🔍 Detectar Anomalías con IA</h2>
          <p className="detector-description">
            Sube una imagen y la IA detectará automáticamente mascotas sueltas, 
            vehículos mal estacionados, personas no autorizadas y más.
          </p>
          
          <ImageUploader 
            onImageSelect={setImage} 
            label="Foto del área a analizar" 
          />
          
          <div className="form-group">
            <label>Ubicación (opcional)</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ej: Piscina, Estacionamiento B, Área de juegos..."
            />
          </div>

          <button 
            onClick={handleDetect} 
            disabled={!image || loading} 
            className="btn-detect"
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Analizando con IA...
              </>
            ) : (
              '🔍 Detectar Anomalías'
            )}
          </button>
        </div>
      )}

      <div className="incidents-content">
        <div className="content-header">
          <div className="tabs">
            <button
              className={`tab ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              ⚠️ Pendientes
            </button>
            <button
              className={`tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              📋 Todos
            </button>
          </div>

          <div className="incidents-count">
            {incidents.length} incidente{incidents.length !== 1 ? 's' : ''}
          </div>
        </div>

        {incidents.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">✅</span>
            <p>
              {filter === 'pending' 
                ? 'No hay incidentes pendientes' 
                : 'No hay incidentes registrados'}
            </p>
          </div>
        ) : (
          <div className="incidents-grid">
            {incidents.map(incident => (
              <div key={incident.id} className="incident-card">
                {incident.photo && (
                  <div className="incident-photo">
                    <img src={incident.photo} alt="Incidente" />
                    <div className={`confidence-badge ${getSeverityColor(incident.confidence_score)}`}>
                      {(incident.confidence_score * 100).toFixed(0)}% confianza
                    </div>
                  </div>
                )}
                
                <div className="incident-content">
                  <div className="incident-header">
                    <span className="incident-icon">
                      {getIncidentIcon(incident.incident_type)}
                    </span>
                    <span className="incident-type">
                      {incident.incident_type_display}
                    </span>
                  </div>
                  
                  <p className="incident-description">{incident.description}</p>
                  
                  <div className="incident-meta">
                    {incident.location && (
                      <div className="meta-item">
                        <span className="meta-icon">📍</span>
                        <span className="meta-text">{incident.location}</span>
                      </div>
                    )}
                    <div className="meta-item">
                      <span className="meta-icon">🕐</span>
                      <span className="meta-text">
                        {new Date(incident.detected_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {incident.is_resolved ? (
                    <div className="incident-status resolved">
                      ✓ Resuelto
                      {incident.resolved_by_username && (
                        <span className="resolved-by">
                          por {incident.resolved_by_username}
                        </span>
                      )}
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleResolve(incident)} 
                      className="btn-resolve"
                    >
                      ✓ Marcar como Resuelto
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SecurityAI;
