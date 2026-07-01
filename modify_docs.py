import re

with open("docs/NETSHIELD_ENGINEERING_MANUAL.md", "r") as f:
    text = f.read()

# 1. Expand "Why NOT Use Existing Tools"
old_tools_text = """It is valid to ask why not use existing tools. Existing tools absolutely cover individual slices. DNS sinkholes, enterprise proxies, SIEM dashboards, and endpoint vault systems already exist. The gap this project fills is not “no tool exists”; the gap is “how to own and understand the full pipeline in one developer-operable architecture with transparent code-level control and educational traceability.” Existing tools often either hide internals behind vendor abstractions or require complex infrastructure and licensing commitments. NetShield gives a codebase where policy, telemetry, and vault behavior are inspectable and modifiable by the same team, with concrete file-level ownership in `proxy/`, `api/`, and `frontend/`."""

new_tools_text = """It is valid to ask why not use existing tools. Existing tools absolutely cover individual slices, but fail to provide an integrated, inspectable, end-to-end control loop without immense complexity. 

- **Nginx / HAProxy proxying:** Great for reverse proxying, but lack native, inline threat feed capabilities and application-specific telemetry out of the box. You'd need complex Lua scripts or external auth subrequests.
- **Pi-hole / AdGuard (DNS filtering):** Excellent for network-wide blocking, but operates strictly at the DNS level. They provide no HTTP-level visibility, cannot distinguish between API paths, and cannot intercept/vault specific malicious payloads.
- **SIEM Systems (Splunk, ELK):** Excellent for dashboarding and post-facto analysis, but they are read-only. They analyze what already happened but cannot act as inline enforcement proxies.
- **Standalone Vaults (HashiCorp, Bitwarden):** Strong for storing generic secrets, but lack automated traffic interception and integrated file-quarantine lifecycles out of the box.

NetShield fills the gap by combining inline enforcement with deep observability and immediate payload quarantining, avoiding the operational friction of stitching these four disparate enterprise tools together."""

if old_tools_text in text:
    text = text.replace(old_tools_text, new_tools_text)

# Append new sections at the end
new_sections = """

---

# PART 4: ADVANCED ENGINEERING & PRODUCTION READINESS

## System Guarantees & Non-Guarantees

Real systems are defined more by what they promise than their implementation. These are the formal boundaries of NetShield's capabilities.

### Guarantees
- **Eventual Consistency with Low Latency:** Policy updates (like new blocklists) are eventually consistent but effectively near-immediate due to the shared SQLite database. The proxy doesn't need to be restarted to pick up new rules.
- **High Availability (Proxy Layer):** The C proxy continues enforcing policy even if the Python API goes down. It runs independently and relies only on the shared DB file for state.
- **Secure Confidentiality & Integrity:** The Vault ensures robust confidentiality and integrity for quarantined files using native AES-GCM and PBKDF2 cryptography via a segregated C++ subprocess.
- **Fail-Open/Fail-Closed Determinism:** If a threat update fails, the system fails closed (maintains the previous good state). However, if the SQLite DB is fully corrupt, the current proxy design may fail-open or crash depending on the error handler, requiring manual intervention.

### Non-Guarantees
- **No Global Distributed Consistency:** The current shared SQLite architecture guarantees correctness only on a single node. Scaling horizontally would break synchronous policy awareness.
- **No Deep Packet Inspection (DPI):** The system heuristically evaluates headers (e.g. `Content-Disposition`, MIME types) but does not unpack and evaluate encrypted packet streams intrinsically.
- **No TLS Decryption:** For HTTPS, NetShield operates as a TCP relay after initial domain verification via CONNECT. It does not perform MITM TLS decryption to peer inside HTTPS traffic.

## Performance Model (Realistic)

Understanding scalability beyond Big-O complexity requires examining real-world deployment bottlenecks.

### Expected Throughput & Latency
- **Proxy Latency Breakdown:** 
  - Socket Read & Parse: ~0.5ms 
  - DB Policy Lookup: ~1-5ms (fast local SQLite read)
  - Upstream Connection & Forward: ~10-100ms (network bound)
  - DB Log Write: ~1-5ms (async blocking)
- **Throughput:** Based on the threading model, expect ~500-1000 requests/sec bounded primarily by SQLite write locks and network upstream latency, not CPU limits.

### Primary Bottlenecks
- **SQLite Write Locks:** The `traffic_logs` table accumulates sequentially. High concurrency could lead to lock contention and `database is locked` exceptions, introducing latency.
- **Blocking IO Model:** The C queue/worker architecture currently uses blocking socket IO. Extreme loads would benefit from `epoll` or `kqueue`.
- **Subprocess Spawning:** Vault encryption spawns isolated C++ processes. While more secure, process creation overhead bounds the max concurrent file vaults per second.

## Failure Scenarios & Recovery

Anticipating end-to-end failure chains is critical for production administration. 

1. **Database Lock Contention (SQLite):**
   - **Scenario:** High traffic volume causes the proxy log writer to lock out the API reader.
   - **Impact:** Analytics drop out; proxy worker threads stall waiting for the DB lock, temporarily degrading request throughput.
   - **Recovery:** Current design relies on busy timeouts. Future fixes require migrating to a decoupled logging queue.

2. **Threat Feed Updater Crash mid-sync:**
   - **Scenario:** The Python `update_threats()` process fails due to bad network mid-ingestion.
   - **Impact:** Partial dataset inserted. The system could enforce an incomplete policy until the next sync window.
   - **Recovery:** Run a manual refresh via the `Settings` UI.

3. **Vault Encryptor Subprocess Failure:**
   - **Scenario:** The C++ binary core dumps due to memory exhaustion or malformed inputs during interception.
   - **Impact:** The proxy intercepts the file and drops it entirely, returning an intercept success page, but the file is lost.
   - **Recovery:** Increase container memory limits and implement stronger file hash verification before committing DB entries.

4. **WebSocket Connection Floods:**
   - **Scenario:** Thousands of clients connect to the Live Dashboard concurrently.
   - **Impact:** Thread exhaustion and severe sluggishness in the broadcaster loop, dragging down the entire API deployment. 
   - **Recovery:** Gate WebSocket access via stricter Auth, or move pub/sub scaling to Redis.

## Threat Model

NetShield is a security appliance, which warrants defining its defense perimeter and threat assumptions.

### Defenses In-Scope
- **Malicious/Phishing Domains:** Prevent outbound connections to known bad infrastructure using real-time synced lists.
- **Drive-by Tracking / Adware:** Block high-volume metrics endpoints and tracking domains.
- **Unsafe Downloads (Heuristic):** Automatically quarantine unrequested binary downloads via proxy interception before they hit the filesystem.

### Attacks Not Defended (Out-of-Scope)
- **Encrypted Payload Malware:** If a payload is downloaded via an HTTPS tunnel directly (bypassing heuristics) or compressed securely, NetShield cannot examine it.
- **DNS-level Spoofing:** NetShield evaluates HTTP hosts, not upstream DNS responses.
- **MITM Interface Sniffing:** We do not intercept/decrypt valid TLS transit outside of HTTP heuristic interception. 
- **Insider Threat / DB manipulation:** Someone with root access to the Docker Volumes can manipulate `netshield.db` directly.

### Defined Attack Surfaces
- **Proxy Input Handlers:** Parsers in `proxy_parse.c` are vulnerable to maliciously crafted HTTP headers (buffer overflow / segment faults).
- **API Endpoints:** WebSockets could be DDoSed. 
- **Vault Tokens:** JWT tokens could be brute-forced if the secret entropy is compromised.

## Schema Design Decisions

The database design intentionally embraces practical tradeoffs over academic normalization.

- **`traffic_logs` is append-only:** By treating traffic logs as immutable flat events, we sacrifice normalization (duplicating strings like IP addresses and hostnames) to aggressively increase insert speed and simplify chronological polling.
- **`threats` uses domain as its primary key strategy:** This provides an immediate indexed O(1) lookup path for the proxy enforcement function (`is_domain_blocked`), optimizing the hottest critical path.
- **`vault_files` stores metadata, not BLOBs:** Using external pointers to AES-encrypted files on disk prevents database bloat, keeping the SQLite DB highly portable and performant for traffic/threat queries.
- **Intentional Simplicity:** There are no complex relational inner-joins needed for the core functionality. 

## Testing Strategy

NetShield employs a multi-tiered approach to QA, reflecting a production-aware mindset.

1. **Unit Testing:** Focus on verifying isolated critical functions, like the HTTP parser logic (`proxy_parse.c`) handling edge-case headers, and proper AES-GCM output parsing from the C++ `encryptor`.
2. **Integration Testing:** Spin up the full system using Docker and run E2E assertions for the complete flow: simulate a blocked domain request and verify the corresponding event appears in the REST `logs` endpoint.
3. **Load and Stress Testing:** Execute synthetic traffic spikes (e.g. `wrk` with 1,000 req/sec) to document threading behavior, queue backlog thresholds, and pinpoint the exact throughput ceiling where SQLite locking degrades performance.
4. **Failure Injection:** Chaos experiments, such as intentionally terminating the API container, to verify the Proxy fails gracefully and continues enforcing the last known domain policy.

## Deployment Model

The deployment framework focuses on isolated environments, reproducibility, and local control.
- **Local Spin-Up:** Handled entirely by `docker-compose up --build`. No external dependencies are required. The proxy binds to `8888`, the API to `8000`.
- **Environment & Secrets:** Handled dynamically via `.env` file ingestion. Secrets (like `SERVER_MASTER_PASSWORD` and `SERVER_SECRET`) are never hardcoded and flow through to Docker environment properties.
- **Scaling Implications:** The current shared-volume design restricts scaling to one giant node. If we needed to handle multi-region proxying, we would shift off SQLite to Postgres and use Redis for shared threat-list memory.

## Comparison With Alternative Architectures

| Approach | Biggest Strength | Why we Rejected It | 
| :--- | :--- | :--- | 
| **API-Based Filtering (Endpoint Side)** | Easy frontend integration | Introduces severe latency and requires embedding logic into every single client instead of operating holistically at the gateway layer. |
| **DNS-based Filtering (Pi-Hole)** | Incredibly fast, drops traffic before HTTP | Cannot see URL paths, Methods, or Headers. Cannot intercept/quarantine risky file payloads. Operates strictly in a "black and white" block matrix. |
| **Full DPI Proxy (Squid + SSL Bumping)** | Maximum control, full visibility into HTTPS | Immense complexity required in distributing CA certs to devices. Very high CPU overhead. High risk of breaking modern webapps due to certificate pinning. |
| **Current Integrated Gateway** | End-to-end visibility + interception capabilities | Requires maintaining components across C, Python, and C++. Throughput is somewhat lower than raw network appliances. |

## Next Iteration Plan ("If I had 2 more weeks")

To move NetShield from an operational prototype to a highly scaled enterprise fixture, the next roadmap includes:

1. **Migrate to PostgreSQL & Redis Queue:** Replacing SQLite with Postgres for durable, highly concurrent reads, and implementing an async Redis queue for `traffic_logs` to solve DB write blocking.
2. **Distributed Sync Locks:** Transitioning the threat updater to use a distributed lock (e.g. Redis/Etcd) to permit multi-pod API scaling without duplicate syncing.
3. **Formalizing Heuristics with Machine Learning:** Instead of just examining `Content-Disposition`, implement a local Isolation Forest logic-engine using Scikit-Learn to score abnormal traffic spikes or payload attributes heuristically.
4. **Expanded Rust/C++ Parser:** Refactoring `proxy_parse.c` into Rust or a hardened C++ module with AFL fuzz testing to unconditionally prevent buffer overflows from malformed proxy inputs. 
"""

if "System Guarantees & Non-Guarantees" not in text:
    text += new_sections

# Build a Table of Contents based on # and ##
lines = text.split("\n")
toc_lines = ["# Table of Contents\n"]
for line in lines:
    if line.startswith("# "):
        title = line[2:].strip()
        link = title.lower().replace(" ", "-").replace("(", "").replace(")", "").replace(".", "").replace(":", "").replace("/", "")
        toc_lines.append(f"- [{title}](#{link})")
    elif line.startswith("## "):
        title = line[3:].strip()
        link = title.lower().replace(" ", "-").replace("(", "").replace(")", "").replace(".", "").replace(":", "").replace("/", "")
        toc_lines.append(f"  - [{title}](#{link})")

toc_text = "\n".join(toc_lines) + "\n\n"

# Insert TOC right after the first title or at the top
if text.startswith("#"):
    first_newline = text.find("\n")
    text = text[:first_newline+1] + "\n" + toc_text + text[first_newline+1:]
else:
    text = toc_text + text

with open("docs/NETSHIELD_ENGINEERING_MANUAL.md", "w") as f:
    f.write(text)

print("Done")
