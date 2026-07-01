import React from 'react';
import { Shield, LayoutDashboard, ShieldAlert, FolderLock, Settings, LogOut } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: 'Activity', icon: LayoutDashboard },
    { id: 'threats', label: 'Security', icon: ShieldAlert },
    { id: 'vault', label: 'Vault', icon: FolderLock },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Shield size={32} />
        <span>NetShield</span>
      </div>
      
      <nav className="nav-menu">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <div 
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer" style={{ marginTop: 'auto', padding: '20px' }}>
        <div className="nav-item danger" onClick={onLogout} style={{ opacity: 0.6 }}>
          <LogOut size={20} />
          <span>Exit Gateway</span>
        </div>
      </div>
    </aside>
  );
}
