import React, { useRef, useState } from 'react';
import { HiOutlineUpload, HiOutlineChartBar, HiOutlineLightningBolt, HiOutlinePresentationChartLine } from 'react-icons/hi';
import axios from '../utils/axiosConfig';
import './FileUpload.css';

const FileUpload = ({ onFileUpload, onLoadingChange, onError }) => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleFileSelect = async (file) => {
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      onError('Please upload a CSV file');
      return;
    }

    setFileName(file.name);
    onLoadingChange(true);

    const formData = new FormData();
    formData.append('csvFile', file);

    try {
      const response = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          // Progress tracking can be added here if needed
        },
      });

      if (response.data.success) {
        onFileUpload(response.data);
      } else {
        onError('Failed to process CSV file');
      }
    } catch (error) {
      console.error('Upload error:', error);
      onError(
        error.response?.data?.error || 'Error uploading file. Please try again.'
      );
    } finally {
      onLoadingChange(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="file-upload-container">
      <div
        className={`upload-area ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileInputChange}
          style={{ display: 'none' }}
        />

        <div className="upload-content">
          <div className="upload-icon">
            <HiOutlineUpload />
          </div>

          <h2 className="upload-title">
            {fileName ? fileName : 'Drop your CSV file here'}
          </h2>
          <p className="upload-subtitle">
            {fileName
              ? 'Click to select a different file'
              : 'or click to browse files'}
          </p>
        </div>
      </div>

      
    </div>
  );
};

export default FileUpload;
