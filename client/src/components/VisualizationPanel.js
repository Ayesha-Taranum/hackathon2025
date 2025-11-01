import React, { useState, useMemo } from 'react';
import { HiOutlineChartBar, HiOutlineTrendingUp, HiOutlineChartPie } from 'react-icons/hi';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import './VisualizationPanel.css';

const COLORS = ['#3182ce', '#4299e1', '#63b3ed', '#90cdf4', '#bee3f8', '#cbd5e0', '#a0aec0', '#718096'];

const VisualizationPanel = ({ data, headers, stats, selectedColumn }) => {
  const [chartType, setChartType] = useState('bar');
  const [selectedField, setSelectedField] = useState(selectedColumn || headers[0]);

  const numericHeaders = useMemo(() => {
    return headers.filter(
      (header) => stats[header] && stats[header].type === 'numeric'
    );
  }, [headers, stats]);

  const categoricalHeaders = useMemo(() => {
    return headers.filter(
      (header) => stats[header] && stats[header].type === 'categorical'
    );
  }, [headers, stats]);

  // Prepare data for numeric charts
  const prepareNumericData = (field) => {
    const values = data
      .map((row) => parseFloat(row[field]))
      .filter((v) => !isNaN(v) && isFinite(v));

    // Create histogram data
    if (values.length === 0) return [];

    const min = Math.min(...values);
    const max = Math.max(...values);
    const bucketCount = Math.min(20, Math.floor(Math.sqrt(values.length)));
    const bucketSize = (max - min) / bucketCount;

    const buckets = Array(bucketCount)
      .fill(0)
      .map((_, i) => ({
        range: `${(min + i * bucketSize).toFixed(1)} - ${(min + (i + 1) * bucketSize).toFixed(1)}`,
        value: 0,
        mid: min + (i + 0.5) * bucketSize,
      }));

    values.forEach((value) => {
      const bucketIndex = Math.min(
        Math.floor((value - min) / bucketSize),
        bucketCount - 1
      );
      buckets[bucketIndex].value += 1;
    });

    return buckets;
  };

  // Prepare data for categorical charts
  const prepareCategoricalData = (field) => {
    const valueCounts = {};
    data.forEach((row) => {
      const value = String(row[field] || 'N/A');
      valueCounts[value] = (valueCounts[value] || 0) + 1;
    });

    return Object.entries(valueCounts)
      .map(([name, value]) => ({ name: name.substring(0, 30), value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 15);
  };

  const numericChartData = useMemo(() => {
    if (!selectedField || !numericHeaders.includes(selectedField)) return [];
    return prepareNumericData(selectedField);
  }, [selectedField, numericHeaders, data]);

  const categoricalChartData = useMemo(() => {
    if (!selectedField || !categoricalHeaders.includes(selectedField)) return [];
    return prepareCategoricalData(selectedField);
  }, [selectedField, categoricalHeaders, data]);

  const isNumeric = numericHeaders.includes(selectedField);
  const chartData = isNumeric ? numericChartData : categoricalChartData;

  const renderChart = () => {
    if (chartData.length === 0) {
      return (
        <div className="no-chart-data">
          <HiOutlineChartBar className="no-data-icon" />
          <p>No data available for visualization</p>
        </div>
      );
    }

    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e1e8ed" />
              <XAxis
                dataKey={isNumeric ? 'range' : 'name'}
                angle={-45}
                textAnchor="end"
                height={100}
                stroke="#718096"
              />
              <YAxis stroke="#718096" />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="value"
                fill="#3182ce"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        if (!isNumeric) {
          return (
            <div className="chart-error">
              Line charts are only available for numeric data
            </div>
          );
        }
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e1e8ed" />
              <XAxis dataKey="range" angle={-45} textAnchor="end" height={100} stroke="#718096" />
              <YAxis stroke="#718096" />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#3182ce"
                strokeWidth={2}
                dot={{ fill: '#3182ce', r: 3 }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        if (chartData.length === 0) {
          return (
            <div className="chart-error">
              No data available for this field to display a pie chart.
            </div>
          );
        }
        // For numeric data, use the histogram buckets for pie chart
        const pieChartData = isNumeric ? numericChartData.map(bucket => ({
          name: bucket.range,
          value: bucket.value
        })) : chartData;
        
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name.substring(0, 15)} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {pieChartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className="visualization-panel">
      <div className="viz-controls">
        <div className="control-group">
          <label className="control-label">Select Field:</label>
          <select
            className="field-select"
            value={selectedField}
            onChange={(e) => setSelectedField(e.target.value)}
          >
            <optgroup label="Numeric Fields">
              {numericHeaders.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </optgroup>
            <optgroup label="Categorical Fields">
              {categoricalHeaders.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="control-group">
          <label className="control-label">Chart Type:</label>
          <div className="chart-type-buttons">
            <button
              className={`chart-type-btn ${chartType === 'bar' ? 'active' : ''}`}
              onClick={() => setChartType('bar')}
            >
              <HiOutlineChartBar />
              Bar
            </button>
            <button
              className={`chart-type-btn ${chartType === 'line' ? 'active' : ''}`}
              onClick={() => setChartType('line')}
              disabled={!isNumeric}
            >
              <HiOutlineTrendingUp />
              Line
            </button>
            <button
              className={`chart-type-btn ${chartType === 'pie' ? 'active' : ''}`}
              onClick={() => {
                const hasData = isNumeric ? numericChartData.length > 0 : categoricalChartData.length > 0;
                if (hasData) {
                  setChartType('pie');
                }
              }}
              disabled={(isNumeric && numericChartData.length === 0) || (!isNumeric && categoricalChartData.length === 0)}
              title={(isNumeric && numericChartData.length === 0) || (!isNumeric && categoricalChartData.length === 0) ? 'No data available' : 'Show pie chart'}
            >
              <HiOutlineChartPie />
              Pie
            </button>
          </div>
        </div>
      </div>

      <div className="chart-container">
        {renderChart()}
      </div>

      {selectedField && stats[selectedField] && (
        <div className="field-summary">
          <h3 className="summary-title">Field Summary: {selectedField}</h3>
          <div className="summary-content">
            {stats[selectedField].type === 'numeric' ? (
              <>
                <div className="summary-item">
                  <span className="summary-label">Mean:</span>
                  <span className="summary-value">
                    {stats[selectedField].mean.toFixed(4)}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Median:</span>
                  <span className="summary-value">
                    {stats[selectedField].median.toFixed(4)}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Range:</span>
                  <span className="summary-value">
                    {stats[selectedField].min.toFixed(2)} - {stats[selectedField].max.toFixed(2)}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="summary-item">
                  <span className="summary-label">Unique Values:</span>
                  <span className="summary-value">
                    {stats[selectedField].uniqueValues}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Total Count:</span>
                  <span className="summary-value">
                    {stats[selectedField].count}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VisualizationPanel;
