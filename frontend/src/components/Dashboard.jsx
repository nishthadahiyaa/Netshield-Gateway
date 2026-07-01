import React, { useState, useEffect, useRef } from 'react';
import { Activity, ShieldCheck, ShieldAlert, ArrowUpRight, Globe, Zap, Cpu, BarChart3, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { authFetch } from '../utils/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_requests: 0,
    blocked_requests: 0,
    allowed_requests: 0,
    bandwidth: { total_in: 0, total_out: 0 },
    top_domains: [],
    threat_distribution: {},
    system_stats: {}
  });
  
  const [logs, setLogs] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wsStatus, setWsStatus] = useState('connecting');
  const ws = useRef(null);

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [statsRes, logsRes, chartRes] = await Promise.all([
          authFetch(`/api/traffic/stats`),
          authFetch(`/api/traffic/logs?limit=50`),
          authFetch(`/api/traffic/chart`)
        ]);
        
        if (statsRes.ok) setStats(await statsRes.json());
        if (logsRes.ok) setLogs(await logsRes.json());
        if (chartRes.ok) setChartData(await chartRes.json());
        
      } catch (error) {
        console.error("Failed to fetch initial baseline data:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchAnomalies = async () => {
      try {
        const res = await authFetch('/api/anomaly/analyze');
        if (res.ok) {
          const data = await res.json();
          setAnomalies(data.data);
        }
      } catch (e) {
        console.error("Anomaly audit failed", e);
      }
    };

    fetchInitialData();
    fetchAnomalies();
    const anomalyInterval = setInterval(fetchAnomalies, 15000);

    const connectWebSocket = () => {
      setWsStatus('connecting');
      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      ws.current = new WebSocket(`${wsProto}//${window.location.host}/api/traffic/live`);
      
      ws.current.onopen = () => setWsStatus('active');

      ws.current.onmessage = (event) => {
        const payload = JSON.parse(event.data);
        if (payload.type === 'new_log') {
            setLogs(prevLogs => [payload.data, ...prevLogs].slice(0, 50));
            // Refetch stats on new log to keep bandwidth/top-domains fresh
            authFetch(`/api/traffic/stats`).then(res => res.json()).then(data => setStats(data));
        } else if (payload.type === 'update_stats') {
            setStats(payload.data);
            setTimeout(async () => {
                const res = await authFetch(`/api/traffic/chart`);
                if(res.ok) setChartData(await res.json());
            }, 500); 
        }
      };

      ws.current.onclose = () => {
          setWsStatus('disconnected');
          setTimeout(connectWebSocket, 3000);
      };
      
      ws.current.onerror = () => ws.current.close();
    };

    connectWebSocket();
    return () => {
      ws.current && ws.current.close();
      clearInterval(anomalyInterval);
    };
  }, []);

  const activeWorkers = parseInt(stats.system_stats.active_workers || "0");
  const threadPercent = (activeWorkers / 50) * 100;

  return (
    <div className="dashboard-wrapper">
      <div className="header">
        <h1>Network Activity</h1>
        <p>Live session telemetry from the gateway core.</p>
        <span className="stat-indicator" style={{marginTop: '8px', color: wsStatus === 'active' ? 'var(--success)' : 'var(--warning)'}}>
           {wsStatus === 'active' ? '● Live Feed' : '○ Reconnecting...'}
        </span>
      </div>

      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-header">
            <Activity size={18} color="var(--accent-blue)" />
            Total Requests
          </div>
          <div className="stat-value">{stats.total_requests.toLocaleString()}</div>
          <div className="stat-indicator"><ArrowUpRight size={14} /> Requests</div>
        </div>
        
        <div className="stat-card glass-panel">
          <div className="stat-header">
            <ShieldCheck size={18} color="var(--success)" />
            Safe
          </div>
          <div className="stat-value">{stats.allowed_requests.toLocaleString()}</div>
          <div className="stat-indicator"><ArrowUpRight size={14} /> Allowed</div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-header">
            <ShieldAlert size={18} color="var(--danger)" />
            Blocked
          </div>
          <div className="stat-value">{stats.blocked_requests.toLocaleString()}</div>
          <div className="stat-indicator danger"><ArrowUpRight size={14} /> Isolated</div>
        </div>
      </div>

      <AnimatePresence>
        {anomalies.length > 0 && (
          <motion.div 
            className="anomaly-alert-zone"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ marginBottom: '24px' }}
          >
            {anomalies.map((a, i) => (
              <div key={i} className="anomaly-bar glass-panel" style={{ borderLeft: `4px solid ${a.severity === 'high' ? 'var(--danger)' : 'var(--warning)'}` }}>
                <div className="anomaly-icon">
                   <AlertTriangle size={18} color={a.severity === 'high' ? 'var(--danger)' : 'var(--warning)'} />
                </div>
                <div className="anomaly-info">
                   <strong>{a.type}: {a.ip}</strong>
                   <p>{a.details}</p>
                </div>
                <div className="anomaly-severity">
                   <span className={`badge ${a.severity === 'high' ? 'danger' : 'warning'}`}>{a.severity.toUpperCase()}</span>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="noc-grid">
        {/* BANDWIDTH INTENSITY */}
        <div className="glass-panel monitoring-card" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={18} color="var(--accent-blue)" /> Bandwidth
          </h3>
          <div className="bandwidth-meter">
            <div className="bandwidth-col">
              <div className="bandwidth-row">
                <span style={{color: 'var(--text-muted)'}}>Ingress (Incoming)</span>
                <span className="gauge-val" style={{color: 'var(--success)'}}>{formatBytes(stats.bandwidth.total_in)}</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: '65%', backgroundColor: 'var(--success)' }}></div>
              </div>
            </div>
            <div className="bandwidth-col">
              <div className="bandwidth-row">
                <span style={{color: 'var(--text-muted)'}}>Egress (Outgoing)</span>
                <span className="gauge-val" style={{color: 'var(--accent-blue)'}}>{formatBytes(stats.bandwidth.total_out)}</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: '40%', backgroundColor: 'var(--accent-blue)' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* TOP DOMAINS RANKING */}
        <div className="glass-panel monitoring-card" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Globe size={18} color="var(--accent-blue)" /> Top Domains
          </h3>
          <div className="domain-ranking-list">
            {stats.top_domains.slice(0, 5).map((d, index) => (
              <div key={index} className="ranking-item">
                <div className="ranking-domain">{index + 1}. {d.domain}</div>
                <div className="ranking-count">{d.count} req</div>
                <div className="progress-bar-bg" style={{ gridColumn: '1 / span 2', height: '4px' }}>
                   <div className="progress-bar-fill" style={{ width: `${Math.min(100, (d.count / (stats.top_domains[0]?.count || 1)) * 100)}%`, backgroundColor: 'var(--accent-blue)' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* THREAD UTILIZATION */}
        <div className="glass-panel monitoring-card" style={{ padding: '24px', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left' }}>
            <Cpu size={18} color="var(--warning)" /> System Load
          </h3>
          <div className="resource-gauge" style={{ marginTop: '20px' }}>
             <div className="gauge-val" style={{ fontSize: '3rem', color: threadPercent > 80 ? 'var(--danger)' : 'var(--warning)' }}>
               {activeWorkers}
             </div>
             <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px' }}>
               Active Sessions (Max 50)
             </div>
             <div className="progress-bar-bg" style={{ margin: '20px 0', height: '12px' }}>
                <div className="progress-bar-fill" style={{ width: `${threadPercent}%`, backgroundColor: threadPercent > 80 ? 'var(--danger)' : 'var(--warning)' }}></div>
             </div>
             <p style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Active connection telemetry</p>
          </div>
        </div>
      </div>

      {/* 24 HOUR AGGREGATION CHART */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
         <h3 style={{ marginBottom: '16px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
           <BarChart3 size={18} color="var(--accent-blue)" /> 24-Hour Activity
         </h3>
         <div style={{ width: '100%', height: 260 }}>
           <ResponsiveContainer>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAllowed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--success)" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="var(--success)" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--danger)" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="var(--danger)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="time" stroke="var(--text-muted)" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                  <YAxis stroke="var(--text-muted)" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1d2e', borderColor: 'var(--glass-border)', borderRadius: '12px' }} />
                  <Area type="monotone" dataKey="allowed" stroke="var(--success)" fillOpacity={1} fill="url(#colorAllowed)" strokeWidth={2} />
                  <Area type="monotone" dataKey="blocked" stroke="var(--danger)" fillOpacity={1} fill="url(#colorBlocked)" strokeWidth={2} />
              </AreaChart>
           </ResponsiveContainer>
         </div>
      </div>

      <div className="data-table-container glass-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Domain</th>
              <th>Request Path</th>
              <th>Client IP</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => {
              const d = new Date(log.timestamp.endsWith('Z') ? log.timestamp : log.timestamp + 'Z');
              return (
                <tr key={log.id}>
                  <td>{d.toLocaleTimeString()}</td>
                  <td className="domain-cell">{log.domain}</td>
                  <td style={{fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)'}}>{log.path || '/'}</td>
                  <td>{log.client_ip || 'N/A'}</td>
                  <td>
                    <span className={`badge ${log.blocked ? 'danger' : 'success'}`}>
                      {log.blocked ? 'Blocked' : 'Allowed'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
