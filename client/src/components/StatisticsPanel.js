import React from 'react';
import { HiOutlineHashtag, HiOutlineDocumentText } from 'react-icons/hi';
import './StatisticsPanel.css';

const StatisticsPanel = ({ stats, headers, totalRows, compact = false, onColumnSelect }) => {
  const handleCardClick = (header) => {
    if (onColumnSelect) {
      onColumnSelect(header);
    }
  };

  if (compact) {
    return (
      <div className="statistics-compact">
        {headers.slice(0, 6).map((header) => {
          const stat = stats[header];
          if (!stat) return null;

          return (
            <div key={header} className="stat-card-compact">
              <h3 className="stat-header-compact">{header}</h3>
              {stat.type === 'numeric' ? (
                <div className="stat-values-compact">
                  <div className="stat-value-compact">
                    <span className="stat-label-compact">Mean:</span>
                    <span className="stat-number-compact">
                      {stat.mean.toFixed(2)}
                    </span>
                  </div>
                  <div className="stat-value-compact">
                    <span className="stat-label-compact">Range:</span>
                    <span className="stat-number-compact">
                      {stat.min.toFixed(2)} - {stat.max.toFixed(2)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="stat-value-compact">
                  <span className="stat-label-compact">Unique:</span>
                  <span className="stat-number-compact">
                    {stat.uniqueValues}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="statistics-panel">
      <div className="statistics-header">
        <h2 className="panel-title">Data Statistics</h2>
        <div className="total-rows-badge">
          Total Rows: {totalRows.toLocaleString()}
        </div>
      </div>

      <div className="statistics-grid">
        {headers.map((header, index) => {
          const stat = stats[header];
          if (!stat) return null;

          return (
            <div
              key={header}
              className={`stat-card ${onColumnSelect ? 'clickable' : ''}`}
              onClick={() => handleCardClick(header)}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="stat-card-header">
                <h3 className="stat-title">{header}</h3>
                <span className="stat-type-badge">
                  {stat.type === 'numeric' ? (
                    <>
                      <HiOutlineHashtag style={{ marginRight: '4px', display: 'inline' }} />
                      Numeric
                    </>
                  ) : (
                    <>
                      <HiOutlineDocumentText style={{ marginRight: '4px', display: 'inline' }} />
                      Categorical
                    </>
                  )}
                </span>
              </div>

              {stat.type === 'numeric' ? (
                <div className="stat-content">
                  <div className="stat-row">
                    <span className="stat-label">Count:</span>
                    <span className="stat-value">{stat.count}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Mean:</span>
                    <span className="stat-value">{stat.mean.toFixed(4)}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Median:</span>
                    <span className="stat-value">
                      {stat.median.toFixed(4)}
                    </span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Min:</span>
                    <span className="stat-value">{stat.min.toFixed(4)}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Max:</span>
                    <span className="stat-value">{stat.max.toFixed(4)}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Sum:</span>
                    <span className="stat-value">{stat.sum.toFixed(2)}</span>
                  </div>
                </div>
              ) : (
                <div className="stat-content">
                  <div className="stat-row">
                    <span className="stat-label">Total Count:</span>
                    <span className="stat-value">{stat.count}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Unique Values:</span>
                    <span className="stat-value">{stat.uniqueValues}</span>
                  </div>
                  {stat.topValues && stat.topValues.length > 0 && (
                    <div className="top-values-section">
                      <span className="top-values-label">Top Values:</span>
                      <div className="top-values-list">
                        {stat.topValues.slice(0, 5).map((item, idx) => (
                          <div key={idx} className="top-value-item">
                            <span className="top-value-text">
                              {String(item.value).substring(0, 30)}
                              {String(item.value).length > 30 && '...'}
                            </span>
                            <span className="top-value-count">
                              {item.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatisticsPanel;

