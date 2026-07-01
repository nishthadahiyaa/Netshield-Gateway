import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Vault from './components/Vault';
import Threats from './components/Threats';
import Settings from './components/Settings';
import Login from './components/Login';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [token, setToken] = useState(localStorage.getItem('netshield_token'));

  if (!token) {
    return <Login onLogin={setToken} />;
  }

  const handleLogout = () => {
    localStorage.removeItem('netshield_token');
    setToken(null);
  };

  return (
    <div className="layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'threats' && <Threats />}
        {activeTab === 'vault' && <Vault />}
        {activeTab === 'settings' && <Settings />}
      </main>
    </div>
  );
}

export default App;
