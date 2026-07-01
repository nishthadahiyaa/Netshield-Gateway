CREATE TABLE traffic_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  domain TEXT NOT NULL,
  method TEXT,
  path TEXT,
  status_code INTEGER,
  request_size INTEGER,
  response_size INTEGER,
  blocked BOOLEAN DEFAULT FALSE,
  threat_category TEXT,
  client_ip TEXT
);

CREATE TABLE threats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  domain TEXT UNIQUE NOT NULL,
  threat_category TEXT,
  source TEXT,
  date_added DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vault_files (
  id TEXT PRIMARY KEY,
  original_filename TEXT NOT NULL,
  encrypted_filename TEXT NOT NULL,
  file_size INTEGER,
  upload_timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  encryption_key TEXT NOT NULL,
  expiry_hours INTEGER DEFAULT 24,
  one_time BOOLEAN DEFAULT FALSE,
  download_count INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE system_stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stat_key TEXT UNIQUE NOT NULL,
  stat_value TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_traffic_timestamp ON traffic_logs(timestamp);
CREATE INDEX idx_traffic_domain ON traffic_logs(domain);
CREATE INDEX idx_traffic_blocked ON traffic_logs(blocked);
CREATE INDEX idx_threats_domain ON threats(domain);
