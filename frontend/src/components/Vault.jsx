import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileLock, Shield, Download, Trash2, Link as LinkIcon, Copy, Fingerprint, Lock, Key, Globe } from 'lucide-react';
import { authFetch, getAuthToken } from '../utils/api';

export default function Vault() {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [expiryHours, setExpiryHours] = useState(1);
  const [lastUploadToken, setLastUploadToken] = useState(null);
  const fileInputRef = useRef(null);

  const [oneTime, setOneTime] = useState(true);
  const [shareMode, setShareMode] = useState(false);

  // Password Modal State
  const [passwordModal, setPasswordModal] = useState({ isOpen: false, mode: '', file: null });
  const [passwordInput, setPasswordInput] = useState('');

  const fetchFiles = async () => {
    try {
      const res = await authFetch('/api/vault/files');
      if (res.ok) {
        const data = await res.json();
        setFiles(data);
      }
    } catch (err) {
      console.error("Failed to fetch files", err);
    }
  };

  useEffect(() => {
    fetchFiles();
    const interval = setInterval(fetchFiles, 30000); // Polling for status updates (retrieved/expired)
    return () => clearInterval(interval);
  }, []);

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) triggerUploadFlow(droppedFile);
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) triggerUploadFlow(selectedFile);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const triggerUploadFlow = (file) => {
    if (shareMode) {
      processShareUpload(file);
    } else {
      setPasswordModal({ isOpen: true, mode: 'upload', file: file });
    }
  };

  const submitPassword = () => {
    if (!passwordInput.trim()) return;
    if (passwordModal.mode === 'upload') {
        processPersonalUpload(passwordModal.file, passwordInput);
    } else if (passwordModal.mode === 'decrypt') {
        processDecrypt(passwordModal.file, passwordInput);
    }
    setPasswordModal({ isOpen: false, mode: '', file: null });
    setPasswordInput('');
  };

  const processShareUpload = async (file) => {
    setUploading(true);
    setLastUploadToken(null);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('expiry_hours', expiryHours);
    formData.append('one_time', oneTime);

    try {
      const res = await authFetch('/api/vault/share/generate', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setLastUploadToken(data);
        fetchFiles();
      } else {
        alert("Share Generation Failed.");
      }
    } catch (err) {
      console.error("Share error", err);
    } finally {
      setUploading(false);
    }
  };

  const processPersonalUpload = async (file, password) => {
    setUploading(true);
    setLastUploadToken(null);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('password', password);

    try {
      const res = await authFetch('/api/vault/upload', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        fetchFiles();
      } else {
        alert("Personal Upload Failed.");
      }
    } catch (err) {
      console.error("Upload error", err);
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadInit = (fileRec) => {
    const isExpired = fileRec.token_expiry && new Date() > new Date(fileRec.token_expiry + 'Z');
    if (fileRec.is_retrieved || isExpired) return;
    
    if (fileRec.download_token === "personal_vault_item") {
        setPasswordModal({ isOpen: true, mode: 'decrypt', file: fileRec });
    } else {
        window.location.href = `/api/vault/share/download/${fileRec.download_token}`;
        setTimeout(fetchFiles, 2000);
    }
  };

  const processDecrypt = async (fileRec, password) => {
    try {
      const formData = new FormData();
      formData.append('file_id', fileRec.id);
      formData.append('password', password);

      const res = await authFetch(`/api/vault/decrypt`, {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const errTx = await res.json();
        alert("Decryption rejected: " + (errTx.detail || "Authentication Error"));
        fetchFiles();
        return;
      }
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = fileRec.original_filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      fetchFiles(); 
    } catch (err) {
      console.error("Download fail", err);
    }
  };

  const formatTimeRemaining = (expiry) => {
    if (!expiry) return null;
    const diff = new Date(expiry + 'Z') - new Date();
    if (diff <= 0) return "Expired";
    const hours = Math.floor(diff / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    return `${hours}h ${mins}m`;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="vault-wrapper">
      <div className="header vault-header">
        <h1>File Vault</h1>
        <p>Encrypted file storage and secure sharing.</p>
      </div>

      <div className="vault-split">
        {/* LEFT PANEL */}
        <div className="vault-left">
        
          <div className="mode-toggle-box glass-panel" onClick={() => setShareMode(!shareMode)}>
              <div className={`mode-switch ${shareMode ? 'active' : ''}`}>
                 <div className="mode-knob"></div>
              </div>
              <span style={{ fontWeight: 600, color: shareMode ? 'var(--success)' : 'var(--text-main)' }}>
                 {shareMode ? <><Globe size={14} style={{ position: 'relative', top: '2px', marginRight: '4px' }}/> Sharing Mode</> : <><Lock size={14} style={{ position: 'relative', top: '2px', marginRight: '4px' }}/> Private Vault</>}
              </span>
          </div>

          <motion.div 
            className={`drop-zone glass-panel ${isDragging ? 'active' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            animate={{ scale: isDragging ? 1.02 : 1, boxShadow: isDragging ? "0 0 20px rgba(99, 102, 241, 0.4)" : "none", borderColor: shareMode ? "rgba(34, 197, 94, 0.4)" : "rgba(99, 102, 241, 0.4)" }}
            onClick={() => fileInputRef.current?.click()}
          >
            <input type="file" ref={fileInputRef} style={{display: 'none'}} onChange={handleFileSelect} />
            
            <motion.div 
              animate={{ y: uploading ? [0, -10, 0] : 0 }} 
              transition={{ repeat: uploading ? Infinity : 0, duration: 1.5 }}
            >
              {uploading ? <Shield size={48} color={shareMode ? "var(--success)" : "var(--accent-blue)"} /> : <UploadCloud size={48} color="var(--text-muted)" />}
            </motion.div>
            
            <h3>{uploading ? "Encrypting..." : "Drop file here"}</h3>
            <p className="subtitle">{shareMode ? "Generates an anonymous download link" : "Locks behind your private password"}</p>
          </motion.div>

          <AnimatePresence>
            {shareMode && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="vault-controls glass-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                    <label style={{ margin: 0 }}>Expiry (Hours)</label>
                    <span className="value-cap">{expiryHours}h</span>
                </div>
                <div className="slider-row">
                  <input type="range" min="1" max="72" value={expiryHours} onChange={(e) => setExpiryHours(e.target.value)} />
                </div>
                
                <div className="one-time-row" onClick={() => setOneTime(!oneTime)} style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                    <div className={`checkbox ${oneTime ? 'checked' : ''}`}>
                       {oneTime && <div className="check-mark"></div>}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>One-time link</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>File will be deleted after being downloaded once.</span>
                    </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {lastUploadToken && shareMode && (
              <motion.div 
                className="success-card glass-panel"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <div className="success-header">
                  <Fingerprint size={20} color="var(--success)" />
                  <span>Link Created</span>
                </div>
                <div className="copy-box">
                  <input type="text" readOnly value={`${window.location.origin}${lastUploadToken.share_url}`} />
                  <button onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}${lastUploadToken.share_url}`);
                    const btn = document.activeElement;
                    if(btn) {
                       const orig = btn.innerHTML;
                       btn.innerHTML = "Copied!";
                       setTimeout(() => btn.innerHTML = orig, 1500);
                    }
                  }}>
                    <Copy size={16} />
                  </button>
                </div>
                <p className="warning-text" style={{ marginTop: '12px' }}>{oneTime ? "WARNING: This link will expire after 1 download." : "This link is reusable until the expiry window closes."}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT PANEL */}
        <div className="vault-right">
          <motion.div 
            className="vault-grid"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {files.length === 0 ? (
              <div className="empty-vault">
                 <Shield size={48} opacity={0.3} />
                 <h3>The vault is empty</h3>
                 <p>Drop a file to encrypt it.</p>
              </div>
            ) : files.map((f) => {
              const remains = formatTimeRemaining(f.token_expiry);
              const isShared = f.download_token !== "personal_vault_item" && f.download_token !== "auto_intercept";
              const isIntercepted = f.download_token === "auto_intercept";
              const isExpired = remains === "Expired";
              const isLocked = f.is_retrieved || isExpired;
              
              return (
                <motion.div 
                  key={f.id} 
                  className={`vault-card glass-panel ${isLocked ? 'locked' : ''} ${isIntercepted ? 'intercepted' : ''}`}
                  variants={cardVariants}
                  whileHover={{ scale: isLocked ? 1 : 1.02 }}
                  style={{ borderLeft: isShared ? "3px solid var(--success)" : isIntercepted ? "3px solid var(--warning)" : "3px solid transparent" }}
                >
                  <div className="card-top">
                    {isShared ? <Globe size={20} color={isLocked ? "var(--danger)" : "var(--success)"} /> : isIntercepted ? <Fingerprint size={20} color="var(--warning)" /> : <FileLock size={20} color={isLocked ? "var(--danger)" : "var(--accent-blue)"} />}
                    {isLocked && <span className="badge danger"><Lock size={12}/> {isExpired ? 'EXPIRED' : 'DOWNLOADED'}</span>}
                    {!isLocked && <span className="badge success">{isShared ? 'SHARED' : isIntercepted ? 'INTERCEPTED' : 'ACTIVE'}</span>}
                  </div>
                  
                  <h4>{f.original_filename}</h4>
                  <div className="card-meta">
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: '4px' }}>
                        <span>Uploaded: {new Date(f.uploaded_at + 'Z').toLocaleTimeString()}</span>
                        {remains && !isLocked && <span style={{ color: 'var(--warning)', fontWeight: 600 }}>{remains}</span>}
                    </div>
                  </div>

                  <div className="card-actions">
                     <button 
                       className="action-btn download-btn" 
                       disabled={isLocked}
                       onClick={() => handleDownloadInit(f)}
                       style={{ background: isShared ? "var(--success)" : isIntercepted ? "var(--warning)" : undefined }}
                     >
                       {isShared ? <><Download size={16} /> Download</> : isIntercepted ? <><Shield size={16}/> Secure Retrieval</> : <><Download size={16} /> Decrypt</>}
                     </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Password Overlay Modal */}
      <AnimatePresence>
        {passwordModal.isOpen && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div 
              className="modal-content glass-panel"
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
            >
              <div className="modal-icon"><Key size={32} color="var(--accent-blue)" /></div>
              <h2>{passwordModal.mode === 'upload' ? 'Encrypt File' : 'Decrypt File'}</h2>
              <p>Enter your password to secure this file.</p>
              
              <input 
                type="password" 
                placeholder="Password..." 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') submitPassword(); }}
                autoFocus
              />

              <div className="modal-actions">
                <button className="btn-secondary" onClick={() => { setPasswordModal({isOpen: false}); setPasswordInput(''); }}>Cancel</button>
                <button className="btn-primary" onClick={submitPassword}>Confirm</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
