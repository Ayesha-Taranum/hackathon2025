import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { HiOutlineChartBar, HiOutlineUser, HiOutlineExclamationCircle } from 'react-icons/hi';
import './App.css';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import FileUpload from './components/FileUpload';
import LoadingSpinner from './components/LoadingSpinner';
import ProtectedRoute from './components/ProtectedRoute';

const DashboardWrapper = () => {
  const [csvData, setCsvData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleFileUpload = (data) => {
    setCsvData(data);
    setError(null);
  };

  const handleLoadingChange = (isLoading) => {
    setLoading(isLoading);
  };

  const handleError = (errorMessage) => {
    setError(errorMessage);
    setCsvData(null);
  };

  const handleReset = () => {
    setCsvData(null);
    setError(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <div className="App">
      {loading && <LoadingSpinner />}
      <div className="app-container">
        <header className="app-header">
          <div className="header-content">
            <div className="header-left">
              <h1 className="app-title">
                <HiOutlineChartBar className="title-icon" />
                CSV Analytics Dashboard
              </h1>
              <p className="app-subtitle">
                Upload, analyze, and visualize your CSV data with powerful insights
              </p>
            </div>
            <div className="header-right">
              {user && (
                <div className="user-info">
                  <span className="user-name">
                    <HiOutlineUser style={{ marginRight: '6px', display: 'inline', verticalAlign: 'middle' }} />
                    {user.name}
                  </span>
                  <button className="logout-button" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {!csvData ? (
          <FileUpload
            onFileUpload={handleFileUpload}
            onLoadingChange={handleLoadingChange}
            onError={handleError}
          />
        ) : (
          <Dashboard
            data={csvData}
            onReset={handleReset}
            onLoadingChange={handleLoadingChange}
          />
        )}

        {error && (
          <div className="error-message">
            <HiOutlineExclamationCircle className="error-icon" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

const AuthWrapper = ({ component: Component, onAuth, authType }) => {
  const navigate = useNavigate();

  const handleAuth = (user) => {
    onAuth(user);
    navigate('/dashboard');
  };

  return <Component onLogin={authType === 'login' ? handleAuth : undefined} onSignup={authType === 'signup' ? handleAuth : undefined} />;
};

function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleAuth = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthWrapper component={Login} onAuth={handleAuth} authType="login" />
            )
          }
        />
        <Route
          path="/signup"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthWrapper component={Signup} onAuth={handleAuth} authType="signup" />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <DashboardWrapper />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} />
        <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </Router>
  );
}

export default App;
