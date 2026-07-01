import sqlite3
import pandas as pd
from datetime import datetime, timedelta
from database import DB_PATH

class AnomalyEngine:
    def __init__(self):
        self.threshold = 100  # Requests per minute threshold for basic flagging
        
    def analyze_traffic(self):
        """
        Performs statistical analysis on recent traffic to identify potential anomalies.
        Flags IPs with unusual request volumes or patterns.
        """
        try:
            conn = sqlite3.connect(DB_PATH)
            # Fetch last 5 minutes of logs
            five_mins_ago = (datetime.now() - timedelta(minutes=5)).isoformat()
            query = "SELECT client_ip, domain, path, timestamp FROM traffic_logs WHERE timestamp > ?"
            df = pd.read_sql_query(query, conn, params=(five_mins_ago,))
            conn.close()

            if df.empty:
                return []

            # 1. Frequency Analysis (Volume spikes)
            ip_counts = df.groupby('client_ip').size().reset_index(name='count')
            mean_hits = ip_counts['count'].mean()
            std_hits = ip_counts['count'].std() if len(ip_counts) > 1 else 0
            
            anomalies = []
            
            # Simple Z-Score flagging (Statistical AI)
            z_threshold = 2.0
            for _, row in ip_counts.iterrows():
                z_score = (row['count'] - mean_hits) / std_hits if std_hits > 0 else 0
                if z_score > z_threshold or row['count'] > self.threshold:
                    anomalies.append({
                        "ip": row['client_ip'],
                        "type": "Volumetric Spike",
                        "severity": "high" if z_score > 3 else "medium",
                        "details": f"Hit volume ({row['count']}) is {z_score:.1f} sigma from mean."
                    })

            # 2. Path Complexity Analysis (Potential Directory Brute-force)
            path_entropy = df.groupby('client_ip')['path'].nunique().reset_index(name='unique_paths')
            for _, row in path_entropy.iterrows():
                if row['unique_paths'] > 20: # Heuristic for scanning
                    anomalies.append({
                        "ip": row['client_ip'],
                        "type": "Path Scanning",
                        "severity": "medium",
                        "details": f"Accessed {row['unique_paths']} unique endpoints in 5 minutes."
                    })

            return anomalies
            
        except Exception as e:
            print(f"Anomaly Engine Error: {e}")
            return []

engine = AnomalyEngine()
