// src/pages/AccessControl.jsx
import React, { useState } from 'react';
import { recognizeVehicle, recognizeFace } from '../services/ai';
import ImageUploader from '../components/ImageUploader';
import toast from 'react-hot-toast';
import './AccessControl.css';

const AccessControl = () => {
  const [mode, setMode] = useState('vehicle'); // 'vehicle' o 'face'
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleRecognize = async () => {
    if (!image) {
      toast.error('Por favor selecciona una imagen');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      let response;
      if (mode === 'vehicle') {
        response = await recognizeVehicle(image);
      } else {
        response = await recognizeFace(image);
      }

      setResult(response);

      if (response.status === 'granted') {
        toast.success('✅ Acceso concedido');
      } else {
        toast.error('❌ Acceso denegado');
      }
    } catch (error) {
      toast.error('Error al procesar la imagen');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setResult(null);
  };

  return (
    <div className="access-control-page">
      <div className="page-header">
        <h1>🔐 Control de Acceso con IA</h1>
        <p className="page-subtitle">
          Reconocimiento automático de vehículos y personas
        </p>
      </div>

      <div className="mode-selector">
        <button
          className={`mode-button ${mode === 'vehicle' ? 'active' : ''}`}
          onClick={() => {
            setMode('vehicle');
            handleReset();
          }}
        >
          <span className="mode-icon">🚗</span>
          <span className="mode-label">Vehículo</span>
        </button>
        <button
          className={`mode-button ${mode === 'face' ? 'active' : ''}`}
          onClick={() => {
            setMode('face');
            handleReset();
          }}
        >
          <span className="mode-icon">👤</span>
          <span className="mode-label">Rostro</span>
        </button>
      </div>

      <div className="recognition-container">
        <div className="upload-section">
          <h3>
            {mode === 'vehicle' 
              ? '📸 Foto del vehículo' 
              : '📸 Foto del rostro'}
          </h3>
          <ImageUploader
            onImageSelect={setImage}
            label={mode === 'vehicle' 
              ? 'Seleccionar foto del vehículo' 
              : 'Seleccionar foto del rostro'}
          />
        </div>

        <div className="action-section">
          <button
            onClick={handleRecognize}
            disabled={!image || loading}
            className="recognize-button"
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Analizando...
              </>
            ) : (
              <>
                🔍 Reconocer
              </>
            )}
          </button>

          {image && !loading && (
            <button onClick={handleReset} className="reset-button">
              🔄 Nueva imagen
            </button>
          )}
        </div>

        {result && (
          <div className={`result-card ${result.status}`}>
            <div className="result-header">
              <h3>
                {result.status === 'granted' 
                  ? '✅ Acceso Concedido' 
                  : '❌ Acceso Denegado'}
              </h3>
            </div>

            <div className="result-body">
              {mode === 'vehicle' && result.status === 'granted' && (
                <div className="result-details">
                  <div className="detail-item">
                    <span className="detail-label">Placa:</span>
                    <span className="detail-value">{result.license_plate}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Propietario:</span>
                    <span className="detail-value">{result.owner_username}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Vehículo:</span>
                    <span className="detail-value">
                      {result.vehicle_brand} {result.vehicle_model}
                    </span>
                  </div>
                </div>
              )}

              {mode === 'vehicle' && result.status === 'denied' && (
                <div className="result-details">
                  {result.license_plate && (
                    <div className="detail-item">
                      <span className="detail-label">Placa detectada:</span>
                      <span className="detail-value">{result.license_plate}</span>
                    </div>
                  )}
                  <div className="detail-item error">
                    <span className="detail-label">Motivo:</span>
                    <span className="detail-value">{result.reason}</span>
                  </div>
                </div>
              )}

              {mode === 'face' && (
                <div className="result-details">
                  <div className="detail-item">
                    <span className="detail-label">Descripción:</span>
                    <span className="detail-value">{result.description}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Confianza:</span>
                    <span className="detail-value confidence">
                      {(result.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Es residente:</span>
                    <span className={`detail-value ${result.is_resident ? 'success' : 'error'}`}>
                      {result.is_resident ? 'Sí' : 'No'}
                    </span>
                  </div>
                  {result.timestamp && (
                    <div className="detail-item">
                      <span className="detail-label">Timestamp:</span>
                      <span className="detail-value">
                        {new Date(result.timestamp).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="info-section">
        <h3>ℹ️ Información</h3>
        <ul>
          <li>
            <strong>Vehículos:</strong> El sistema extrae automáticamente la placa 
            y verifica si está autorizada en la base de datos.
          </li>
          <li>
            <strong>Rostros:</strong> Identifica personas y determina si son 
            residentes autorizados.
          </li>
          <li>
            <strong>Precisión:</strong> Los resultados incluyen un nivel de 
            confianza de la IA.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AccessControl;
