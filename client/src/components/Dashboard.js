import React, { useState } from 'react';
import { HiOutlineChartBar, HiOutlineRefresh, HiOutlineTrendingUp, HiOutlineChartPie, HiOutlineTable, HiOutlinePresentationChartLine } from 'react-icons/hi';
import './Dashboard.css';
import DataTable from './DataTable';
import StatisticsPanel from './StatisticsPanel';
import VisualizationPanel from './VisualizationPanel';

const Dashboard = ({ data, onReset, onLoadingChange }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedColumn, setSelectedColumn] = useState(null);

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset and upload a new file?')) {
      onReset();
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-title-section">
          <h2 className="dashboard-title">
            <HiOutlineChartBar className="dashboard-icon" />
            {data.fileName}
          </h2>
          <div className="dashboard-info">
            <span className="info-badge">
              {data.totalRows.toLocaleString()} rows
            </span>
            <span className="info-badge">
              {data.headers.length} columns
            </span>
          </div>
        </div>
        <button className="reset-button" onClick={handleReset}>
          <HiOutlineRefresh />
          Upload New File
        </button>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <HiOutlineTrendingUp />
          Overview
        </button>
        <button
          className={`tab-button ${activeTab === 'statistics' ? 'active' : ''}`}
          onClick={() => setActiveTab('statistics')}
        >
          <HiOutlineChartPie />
          Statistics
        </button>
        <button
          className={`tab-button ${activeTab === 'data' ? 'active' : ''}`}
          onClick={() => setActiveTab('data')}
        >
          <HiOutlineTable />
          Data Table
        </button>
        <button
          className={`tab-button ${activeTab === 'visualizations' ? 'active' : ''}`}
          onClick={() => setActiveTab('visualizations')}
        >
          <HiOutlinePresentationChartLine />
          Visualizations
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <div className="overview-section">
            <StatisticsPanel
              stats={data.stats}
              headers={data.headers}
              totalRows={data.totalRows}
              compact={true}
            />
          </div>
        )}

        {activeTab === 'statistics' && (
          <StatisticsPanel
            stats={data.stats}
            headers={data.headers}
            totalRows={data.totalRows}
            onColumnSelect={setSelectedColumn}
          />
        )}

        {activeTab === 'data' && (
          <DataTable
            data={data.data}
            headers={data.headers}
            totalRows={data.totalRows}
            previewRows={data.previewRows}
          />
        )}

        {activeTab === 'visualizations' && (
          <VisualizationPanel
            data={data.data}
            headers={data.headers}
            stats={data.stats}
            selectedColumn={selectedColumn}
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard;
