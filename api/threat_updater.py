import os
import sqlite3
import requests
from datetime import datetime

DB_PATH = os.getenv("DB_PATH", "/data/netshield.db")

# Industry Standard Intelligence Feeds
FEEDS = {
    "steven_black": {
        "url": "https://raw.githubusercontent.com/StevenBlack/hosts/master/hosts",
        "category": "ads",
        "parser": "hosts"
    },
    "urlhaus": {
        "url": "https://urlhaus.abuse.ch/downloads/hostfile/",
        "category": "malware",
        "parser": "hosts"
    }
}

def stream_parse_hosts(url, category, source):
    """Memory-efficient streaming parser for massive hosts files."""
    count = 0
    batch = []
    
    try:
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Pipelining {source} ({category})...")
        response = requests.get(url, stream=True, timeout=20)
        response.raise_for_status()
        
        for line in response.iter_lines(decode_unicode=True):
            if not line: continue
            line = line.strip()
            if line.startswith('#'): continue
            
            parts = line.split()
            # Standard hosts format: 0.0.0.0 domain.com
            if len(parts) >= 2 and parts[0] in ('0.0.0.0', '127.0.0.1'):
                domain = parts[1].lower()
                if domain not in ('localhost', 'localhost.localdomain', 'local', 'broadcasthost', '0.0.0.0'):
                    # Order must match SQL: (domain, category, added_timestamp, is_active, source)
                    batch.append((domain, category, datetime.now().isoformat(), 1, source))
                    count += 1
                    
            # Commit in chunks of 5000 to keep SQLite responsive
            if len(batch) >= 5000:
                commit_batch(batch)
                batch = []
                
        if batch:
            commit_batch(batch)
            
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {source} ingestion complete: {count} nodes.")
        return count
    except Exception as e:
        print(f"[{source}] Feed Failure: {e}")
        return 0

def commit_batch(batch):
    """Atomic batch commit to prevents database locking contention."""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.executemany(
            "INSERT OR IGNORE INTO threats (domain, category, added_timestamp, is_active, source) VALUES (?, ?, ?, ?, ?)",
            batch
        )
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Batch Commit Error: {e}")

def update_threats():
    """Master synchronization engine for global intelligence."""
    start_time = datetime.now()
    total_added = 0
    
    for name, config in FEEDS.items():
        total_added += stream_parse_hosts(config["url"], config["category"], name)
    
    # Telemetry Update
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Calculate strict totals for the noc-dashboard
        total_domains = cursor.execute("SELECT COUNT(*) FROM threats").fetchone()[0]
        
        cursor.execute("""
            INSERT INTO threat_intel_stats (last_update_time, last_added_count, total_domains) 
            VALUES (?, ?, ?)
        """, (datetime.utcnow(), total_added, total_domains))
        
        conn.commit()
        conn.close()
        
        duration = (datetime.now() - start_time).total_seconds()
        print(f"[{datetime.now().strftime('%H:%M:%S')}] NetShield Threat Database Synchronized.")
        print(f" >> Total Protected Domains: {total_domains}")
        print(f" >> Load Duration: {duration:.2f}s")
        
    except Exception as e:
        print(f"Telemetry Update Failed: {e}")

if __name__ == "__main__":
    update_threats()
