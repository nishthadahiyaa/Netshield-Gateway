import React from 'react';
import { Settings as SettingsIcon, Shield, Bell, Lock, Eye, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Settings() {
  return (
    <div className="settings-wrapper">
      <div className="header">
        <h1>Global Configuration</h1>
        <p>Hardening parameters and gateway behavioral switches.</p>
      </div>

      <div className="settings-grid">
        <div className="settings-section glass-panel">
          <h3><Shield size={20} /> Security Core</h3>
          <div className="setting-item">
            <div className="setting-info">
              <span className="label">Auto-Intercept Intercept</span>
              <span className="desc">Automatically isolate suspicious downloads via MitM proxy.</span>
            </div>
            <div className="mode-switch active"><div className="mode-knob"></div></div>
          </div>
          <div className="setting-item">
            <div className="setting-info">
              <span className="label">Encryption Engine</span>
              <span className="desc">Current: AES-256-GCM (Hardware Accelerated)</span>
            </div>
            <div className="badge success">ACTIVE</div>
          </div>
        </div>

        <div className="settings-section glass-panel">
          <h3><Bell size={20} /> Notifications</h3>
          <div className="setting-item">
            <div className="setting-info">
              <span className="label">Threat Alerts</span>
              <span className="desc">Receive desktop notifications on blocked domains.</span>
            </div>
            <div className="mode-switch"><div className="mode-knob"></div></div>
          </div>
        </div>

        <div className="settings-section glass-panel">
          <h3><Eye size={20} /> Interface</h3>
          <div className="setting-item">
            <div className="setting-info">
              <span className="label">High Contrast Mode</span>
              <span className="desc">Enhance visibility for critical telemetry data.</span>
            </div>
            <div className="mode-switch active"><div className="mode-knob"></div></div>
          </div>
        </div>
      </div>

      <div className="audit-log glass-panel" style={{ marginTop: '24px' }}>
         <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Lock size={18}/> System Integrity Audit</h4>
         <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '10px' }}>
            All cryptographic operations are logged natively. No keys are persisted at rest.
            The system master password is derived via PBKDF2-SHA256 (310k iterations).
         </p>
      </div>
    </div>
  );
}
