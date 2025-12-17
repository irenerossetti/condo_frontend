// src/components/ImageUploader.jsx
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import './ImageUploader.css';

const ImageUploader = ({ 
  onImageSelect, 
  label = "Seleccionar imagen", 
  accept = "image/*",
  maxSize = 5 * 1024 * 1024, // 5MB por defecto
  preview = true
}) => {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Validar tipo de archivo
    if (!selectedFile.type.startsWith('image/')) {
      toast.error('Por favor selecciona una imagen válida');
      return;
    }

    // Validar tamaño
    if (selectedFile.size > maxSize) {
      const sizeMB = (maxSize / (1024 * 1024)).toFixed(0);
      toast.error(`La imagen no debe superar ${sizeMB}MB`);
      return;
    }

    setFile(selectedFile);
    
    // Crear preview
    if (preview) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }

    // Notificar al componente padre
    if (onImageSelect) {
      onImageSelect(selectedFile);
    }
  };

  const clearImage = () => {
    setFile(null);
    setPreviewUrl(null);
    if (onImageSelect) {
      onImageSelect(null);
    }
  };

  return (
    <div className="image-uploader">
      {!previewUrl ? (
        <label className="upload-area">
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          <div className="upload-placeholder">
            <span className="upload-icon">📷</span>
            <p className="upload-text">{label}</p>
            <p className="upload-hint">Haz clic para seleccionar</p>
          </div>
        </label>
      ) : (
        <div className="preview-container">
          <img src={previewUrl} alt="Preview" className="preview-image" />
          <button 
            type="button"
            onClick={clearImage} 
            className="clear-button"
            title="Eliminar imagen"
          >
            ✕
          </button>
          <div className="file-info">
            <span className="file-name">{file?.name}</span>
            <span className="file-size">
              {(file?.size / 1024).toFixed(1)} KB
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
