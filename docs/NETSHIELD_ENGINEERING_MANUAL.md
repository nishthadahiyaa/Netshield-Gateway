# Part 1: Project Overview + Architecture

# Table of Contents

- [Part 1: Project Overview + Architecture](#part-1-project-overview-+-architecture)
  - [1) Problem & Motivation (Very Deep)](#1-problem-&-motivation-very-deep)
  - [2) Evolution of Idea](#2-evolution-of-idea)
  - [3) Full System Architecture](#3-full-system-architecture)
  - [4) Data Flow (Step by Step, End to End)](#4-data-flow-step-by-step,-end-to-end)
  - [5) Trade-offs (Scalability vs Simplicity, Performance vs Development Speed)](#5-trade-offs-scalability-vs-simplicity,-performance-vs-development-speed)
  - [6) Exact Problem NetShield Solves, Domain Context, and Real-World Scenarios](#6-exact-problem-netshield-solves,-domain-context,-and-real-world-scenarios)
  - [7) Part 2: Initial Idea to Final System Reconstruction](#7-part-2-initial-idea-to-final-system-reconstruction)
  - [8) Part 3: Core Mental Model (Simple Terms, Full Traceability)](#8-part-3-core-mental-model-simple-terms,-full-traceability)
- [PART 2: SYSTEM ARCHITECTURE (VERY DEEP)](#part-2-system-architecture-very-deep)
  - [Component Map (Top-Level)](#component-map-top-level)
  - [2.1 Proxy Layer](#21-proxy-layer)
  - [2.2 Request Parsing Layer](#22-request-parsing-layer)
  - [2.3 Rule Engine / Filtering Layer](#23-rule-engine--filtering-layer)
  - [2.4 Logging / Storage Layer](#24-logging--storage-layer)
  - [2.5 Config / Control Layer](#25-config--control-layer)
  - [DATA FLOW (CRITICAL)](#data-flow-critical)
  - [Canonical Trace](#canonical-trace)
  - [DESIGN DECISIONS](#design-decisions)
  - [Why Proxy-Based Approach?](#why-proxy-based-approach?)
  - [Why This Parsing Method?](#why-this-parsing-method?)
  - [Why This Rule Structure?](#why-this-rule-structure?)
  - [Cross-Cutting Internal Decisions](#cross-cutting-internal-decisions)
- [PART 3: LOW-LEVEL IMPLEMENTATION (3X DEEPER)](#part-3-low-level-implementation-3x-deeper)
  - [1) REQUEST HANDLING](#1-request-handling)
  - [2) PARSING LOGIC](#2-parsing-logic)
  - [3) RULE ENGINE (MOST IMPORTANT, DEEPEST)](#3-rule-engine-most-important,-deepest)
  - [4) RESPONSE HANDLING](#4-response-handling)
- [PART 4: COMPLETE PROJECT TIMELINE](#part-4-complete-project-timeline)
  - [Phase 1: Basic Proxy (Day 1 to early prototype)](#phase-1-basic-proxy-day-1-to-early-prototype)
  - [Phase 2: Add Parsing (from raw relay to structured request control)](#phase-2-add-parsing-from-raw-relay-to-structured-request-control)
  - [Phase 3: Add Filtering (policy engine emergence)](#phase-3-add-filtering-policy-engine-emergence)
  - [Phase 4: Optimization and Hardening (concurrency, reliability, live operations)](#phase-4-optimization-and-hardening-concurrency,-reliability,-live-operations)
  - [Phase 5: Logging, Scaling Direction, and Platform Convergence](#phase-5-logging,-scaling-direction,-and-platform-convergence)
  - [Phase 6: Current State and Near-Future Refactor Arc](#phase-6-current-state-and-near-future-refactor-arc)
  - [Timeline Summary (Story in One Line per Phase)](#timeline-summary-story-in-one-line-per-phase)
  - [Part 4 Extended: Deeper Episode-by-Episode Reconstruction](#part-4-extended-deeper-episode-by-episode-reconstruction)
  - [Phase 1A: “Make It Relay” Episode](#phase-1a-“make-it-relay”-episode)
  - [Phase 1B: “Keep It Alive Under Concurrency” Episode](#phase-1b-“keep-it-alive-under-concurrency”-episode)
  - [Phase 2A: Parsing Becomes a First-Class Concern](#phase-2a-parsing-becomes-a-first-class-concern)
  - [Phase 2B: Reconstruction and Canonical Forwarding](#phase-2b-reconstruction-and-canonical-forwarding)
  - [Phase 3A: Threat Filtering Prototype](#phase-3a-threat-filtering-prototype)
  - [Phase 3B: External Feed Ingestion and Policy Operations](#phase-3b-external-feed-ingestion-and-policy-operations)
  - [Phase 4A: From Thread-Per-Request to Controlled Worker Architecture](#phase-4a-from-thread-per-request-to-controlled-worker-architecture)
  - [Phase 4B: Observability Convergence (REST + WebSocket)](#phase-4b-observability-convergence-rest-+-websocket)
  - [Phase 5A: Vault Evolution from Experimental Crypto to Secure Pipeline](#phase-5a-vault-evolution-from-experimental-crypto-to-secure-pipeline)
  - [Phase 5B: Security Surface Hardening and Access Control](#phase-5b-security-surface-hardening-and-access-control)
  - [Phase 6A: Integration Debt Becomes the Main Engineering Problem](#phase-6a-integration-debt-becomes-the-main-engineering-problem)
  - [Phase 6B: Probable Future Refactor Sequence](#phase-6b-probable-future-refactor-sequence)
  - [Expanded Retrospective: What the Team Likely Learned](#expanded-retrospective-what-the-team-likely-learned)
- [PART 5: ENGINEERING DECISIONS](#part-5-engineering-decisions)
  - [Decision 1: Build a native proxy core in C instead of implementing traffic-plane logic in Python](#decision-1-build-a-native-proxy-core-in-c-instead-of-implementing-traffic-plane-logic-in-python)
  - [Decision 2: Use queue + worker pool + semaphore instead of thread-per-request](#decision-2-use-queue-+-worker-pool-+-semaphore-instead-of-thread-per-request)
  - [Decision 3: Keep parsing explicit and strict with custom parser modules](#decision-3-keep-parsing-explicit-and-strict-with-custom-parser-modules)
  - [Decision 4: Evaluate rules locally in proxy against SQLite rather than calling API per request](#decision-4-evaluate-rules-locally-in-proxy-against-sqlite-rather-than-calling-api-per-request)
  - [Decision 5: Use shared SQLite file across proxy and API](#decision-5-use-shared-sqlite-file-across-proxy-and-api)
  - [Decision 6: Mix ORM and raw SQL in API layer](#decision-6-mix-orm-and-raw-sql-in-api-layer)
  - [Decision 7: Threat intelligence ingestion via streaming + chunked inserts](#decision-7-threat-intelligence-ingestion-via-streaming-+-chunked-inserts)
  - [Decision 8: Real-time model = REST snapshot + WebSocket deltas](#decision-8-real-time-model-=-rest-snapshot-+-websocket-deltas)
  - [Decision 9: Integrate vault encryption through subprocess bridge to native binary](#decision-9-integrate-vault-encryption-through-subprocess-bridge-to-native-binary)
  - [Decision 10: Add interception workflow in proxy response path](#decision-10-add-interception-workflow-in-proxy-response-path)
  - [Decision 11: Introduce auth gating and route-level protection](#decision-11-introduce-auth-gating-and-route-level-protection)
  - [Decision 12: Keep scaling architecture local-first and defer heavy infra](#decision-12-keep-scaling-architecture-local-first-and-defer-heavy-infra)
- [PART 6: CHALLENGES](#part-6-challenges)
  - [Challenge 1: Performance pressure in proxy hot path](#challenge-1-performance-pressure-in-proxy-hot-path)
  - [Challenge 2: Parsing failures on malformed and fragmented inputs](#challenge-2-parsing-failures-on-malformed-and-fragmented-inputs)
  - [Challenge 3: Rule matching correctness vs simplicity](#challenge-3-rule-matching-correctness-vs-simplicity)
  - [Challenge 4: SQLite contention and contract drift](#challenge-4-sqlite-contention-and-contract-drift)
  - [Challenge 5: Real-time telemetry consistency](#challenge-5-real-time-telemetry-consistency)
  - [Challenge 6: Interception reliability and UX truthfulness](#challenge-6-interception-reliability-and-ux-truthfulness)
  - [Challenge 7: Crypto pipeline and subprocess contract fragility](#challenge-7-crypto-pipeline-and-subprocess-contract-fragility)
  - [Challenge 8: Scaling concerns beyond local-first envelope](#challenge-8-scaling-concerns-beyond-local-first-envelope)
- [PART 7: LIMITATIONS](#part-7-limitations)
  - [Limitation 1: Full HTTP method/protocol compatibility is not guaranteed](#limitation-1-full-http-methodprotocol-compatibility-is-not-guaranteed)
  - [Limitation 2: Partial request assembly is not fully robust in modern proxy path](#limitation-2-partial-request-assembly-is-not-fully-robust-in-modern-proxy-path)
  - [Limitation 3: Domain matching is mostly exact-match with light normalization](#limitation-3-domain-matching-is-mostly-exact-match-with-light-normalization)
  - [Limitation 4: Schema drift can silently impact security behavior](#limitation-4-schema-drift-can-silently-impact-security-behavior)
  - [Limitation 5: Logging and policy checks share SQLite contention surface](#limitation-5-logging-and-policy-checks-share-sqlite-contention-surface)
  - [Limitation 6: Interception relies on heuristics, not deep content intelligence](#limitation-6-interception-relies-on-heuristics,-not-deep-content-intelligence)
  - [Limitation 7: CONNECT tunnel visibility ends after establishment](#limitation-7-connect-tunnel-visibility-ends-after-establishment)
  - [Limitation 8: Real-time dashboard can show short-lived skew](#limitation-8-real-time-dashboard-can-show-short-lived-skew)
  - [Limitation 9: Control-plane protections are strong but not globally distributed](#limitation-9-control-plane-protections-are-strong-but-not-globally-distributed)
  - [Limitation 10: Vault lifecycle semantics are operationally useful but not fully transactional across all edges](#limitation-10-vault-lifecycle-semantics-are-operationally-useful-but-not-fully-transactional-across-all-edges)
  - [Limitation 11: Scalability architecture is intentionally deferred](#limitation-11-scalability-architecture-is-intentionally-deferred)
  - [Limitation 12: Integration complexity is now the primary risk surface](#limitation-12-integration-complexity-is-now-the-primary-risk-surface)
  - [Limitation Summary in One Statement](#limitation-summary-in-one-statement)
- [PART 8: END-TO-END FLOW](#part-8-end-to-end-flow)
  - [8.1 Primary Request Path (Gateway Traffic)](#81-primary-request-path-gateway-traffic)
  - [8.2 Flow Integrity Notes (Why this flow can drift)](#82-flow-integrity-notes-why-this-flow-can-drift)
- [PART 9: MOST IMPORTANT FILES](#part-9-most-important-files)
  - [9.1 Core Runtime Files](#91-core-runtime-files)
  - [9.2 Entry Points](#92-entry-points)
  - [9.3 Critical Logic Hotspots](#93-critical-logic-hotspots)
- [PART 10: INTERVIEW PREP](#part-10-interview-prep)
  - [Q1: Tell me about NetShield.](#q1-tell-me-about-netshield)
  - [Q2: Why did you build it?](#q2-why-did-you-build-it?)
  - [Q3: What challenges did you face?](#q3-what-challenges-did-you-face?)
  - [Q4: What trade-offs did you make?](#q4-what-trade-offs-did-you-make?)
  - [Q5: How would you scale it?](#q5-how-would-you-scale-it?)
- [PART 11: SIMPLIFIED REVISION](#part-11-simplified-revision)
  - [11.1 NetShield in 10 points](#111-netshield-in-10-points)
  - [11.2 NetShield in 5 points](#112-netshield-in-5-points)
  - [11.3 NetShield in one paragraph](#113-netshield-in-one-paragraph)
- [PART 12: FUTURE IMPROVEMENTS](#part-12-future-improvements)
  - [12.1 Scalability Improvements](#121-scalability-improvements)
  - [12.2 Security Upgrades](#122-security-upgrades)
  - [12.3 Architecture Improvements](#123-architecture-improvements)
  - [12.4 Suggested Implementation Order](#124-suggested-implementation-order)
- [PART 4: ADVANCED ENGINEERING & PRODUCTION READINESS](#part-4-advanced-engineering-&-production-readiness)
  - [System Guarantees & Non-Guarantees](#system-guarantees-&-non-guarantees)
  - [Performance Model (Realistic)](#performance-model-realistic)
  - [Failure Scenarios & Recovery](#failure-scenarios-&-recovery)
  - [Threat Model](#threat-model)
  - [Schema Design Decisions](#schema-design-decisions)
  - [Testing Strategy](#testing-strategy)
  - [Deployment Model](#deployment-model)
  - [Comparison With Alternative Architectures](#comparison-with-alternative-architectures)
  - [Next Iteration Plan ("If I had 2 more weeks")](#next-iteration-plan-"if-i-had-2-more-weeks")


## 1) Problem & Motivation (Very Deep)

NetShield exists at the intersection of three recurring operational pain points that usually get solved in isolation but almost never get solved well together in small-to-medium engineering teams. The first pain point is network policy enforcement, where teams want to block known malicious domains and tracking infrastructure at a gateway layer without deploying heavyweight enterprise appliances. The second pain point is observability, where teams may have a blocklist but cannot answer basic forensic questions like what got blocked, what got through, and how traffic behavior changes over time. The third pain point is secure artifact handling, where potentially sensitive or suspicious downloaded payloads need encrypted handling and controlled retrieval, not casual filesystem sprawl. In this repository, those three pains are intentionally connected into one lifecycle rather than treated as separate products.

You can see this design intent encoded directly in `docker-compose.yml`, which wires `proxy`, `api`, and `frontend` as first-class peer services, with shared state through `/data/netshield.db` and `/vault`. The architecture is not accidental glue code. It is a deliberate attempt to make enforcement, telemetry, and secure payload workflow mutually reinforcing. The proxy in `proxy/main.c` can block and log. The API in `api/main.py` plus `api/routers/traffic.py` and `api/websockets_manager.py` can expose and stream those logs. The vault in `api/routers/vault.py` plus `api/encryptor/main.cpp` can secure payloads generated by user upload flows and interception flows. The frontend in `frontend/src/components/Dashboard.jsx`, `frontend/src/components/Threats.jsx`, and `frontend/src/components/Vault.jsx` can present this as one operator experience rather than three disconnected utilities.

A major reason this problem matters is that security controls without explainability become organizationally fragile. Teams lose trust in controls they cannot inspect. If a domain is blocked, operators need to verify that this was due to policy and not due to random network failure. If a threat feed update happened, operators need to verify the impact in actual traffic behavior. If a file is intercepted and vaulted, operators need confidence that cryptographic operations actually completed and that retrieval semantics are enforceable. That trust loop requires traceability from raw network event to UI representation. In this project, that traceability is implemented through shared data contracts across `proxy/main.c` (writer), `api/routers/traffic.py` (reader/aggregator), `api/websockets_manager.py` (stream bridge), and `frontend/src/components/Dashboard.jsx` (renderer).

The likely trigger for building this system is visible in the mixed but coherent choice of technologies. A pure backend developer would have built all components in Python. A pure systems developer would likely keep everything in C/C++. This repo deliberately splits concerns by capability: C for traffic-plane socket handling in `proxy/main.c`, Python for service-plane orchestration in `api/routers/*.py`, JavaScript/React for interaction in `frontend/src/*`, and C++/OpenSSL for crypto operations in `api/encryptor/main.cpp`. That combination usually appears when the builder is solving a real integration problem, not only a tutorial problem. The code carries signs of iterative practical construction: background polling in `api/websockets_manager.py` to avoid event bus complexity, direct `sqlite3` usage in some routes for fast delivery, and then gradual ORM adoption in `api/models.py`. This is exactly how real systems evolve under delivery pressure.

In real-world use, the system can act as a controlled security gateway lab, a prototype SOC dashboard, an educational security platform, or a hiring-project demonstration of end-to-end engineering depth. A lab user can route browser traffic through the proxy on `${PROXY_PORT:-8888}` defined in `docker-compose.yml`, watch live request counts and blocked trends in `frontend/src/components/Dashboard.jsx`, refresh threat intel from public feeds via `api/routers/threats.py` and `api/threat_updater.py`, and use the vault panel in `frontend/src/components/Vault.jsx` to encrypt and share payloads through tokenized workflows. The problem it solves is not “how to block one domain” but “how to operationalize policy + evidence + secure handling in one coherent developer-owned system.”

The pain points addressed are practical and specific:

- Manual blocklists are stale and untrustworthy without refresh pipelines, addressed in `api/threat_updater.py` and `api/routers/threats.py`.
- Proxy behavior is opaque without event persistence, addressed by `proxy/main.c:log_to_db(...)` into `traffic_logs`.
- Historical visibility is weak without query endpoints, addressed by `api/routers/traffic.py` endpoints `/logs`, `/stats`, and `/chart`.
- Live operations are clumsy without push updates, addressed by WebSocket route `/api/traffic/live` in `api/routers/traffic.py` and broadcaster logic in `api/websockets_manager.py`.
- File handling is risky without encryption and constrained retrieval, addressed by `api/routers/vault.py` using native binary calls to `api/encryptor/main.cpp`.

The motivation is also architectural: reducing cognitive fragmentation. In many teams, proxy rules live in one place, telemetry in another stack, and secure file workflows in yet another utility. NetShield’s motivational premise is that these are all manifestations of one defensive workflow and should be modeled in one codebase with explicit contracts and operator feedback loops.

## 2) Evolution of Idea

The initial naive architecture for this class of problem is usually one of two forms. The first naive form is “proxy only.” In that model, a developer writes or configures a proxy that blocks certain hosts and perhaps prints logs to stdout. This is cheap to start but quickly collapses operationally because logs are ephemeral, hard to aggregate, and impossible to visualize in real time for non-terminal users. The second naive form is “dashboard only,” where a backend periodically ingests feeds and exposes chart data, but there is no real enforcement point that can make immediate network decisions. That model looks clean in demos but lacks practical control.

This repository shows evidence of moving beyond both naive forms. The presence of an alternate proxy implementation in `Proxy server/proxyserver.c` and a primary runtime proxy in `proxy/main.c` suggests that the project likely began with simpler proxy experiments and later moved toward integrated policy + logging + interception behavior. The older style in `Proxy server/proxyserver.c` emphasizes cache behavior and GET request handling with LRU semantics. The primary implementation in `proxy/main.c` emphasizes policy lookup against threat intelligence table, connection handling for CONNECT, and telemetry logging into shared DB. That shift indicates maturation from “can I relay HTTP traffic” toward “can I enforce and observe security policy in a sustained system.”

Similarly, the API likely evolved from pure route utilities into a system bridge. `api/main.py` includes explicit startup initialization and background task orchestration (`asyncio.create_task(poll_database_for_updates())`), which is not needed in trivial CRUD apps. The route split into `api/routers/traffic.py`, `api/routers/threats.py`, and `api/routers/vault.py` reflects bounded concerns rather than one monolithic route file. That is a maturity sign: the codebase is not only adding features, it is organizing features around domain responsibilities.

The threat pipeline evolution is also visible. A naive threat approach would hardcode a static list in memory. This project instead pulls from remote sources in `api/threat_updater.py` using two feeds (`STEVENBLACK_HOSTS_URL` and `URLHAUS_URL`) and persists updates into SQLite so that proxy decisions can use current policy without restarts. The addition of status endpoints in `api/routers/threats.py` (`/status`, `/stats`, `/recent`) shows a second-stage maturity move: once ingestion exists, operators need introspection into ingestion quality and freshness.

Vault evolution appears to have moved from standalone encryption experimentation to integrated service workflows. The `encrypty/` folder is a separate C++ project with process management and simple byte-shift crypto-like behavior (`encrypty/src/app/encryptDecrypt/Cryption.cpp`), while the API-integrated vault uses `api/encryptor/main.cpp` with AES-GCM and PBKDF2. That indicates conceptual progression: from experimenting with parallelized file transformations toward using cryptographically robust primitives in a service-consumable binary interface. This is not just feature addition; it is improvement in security model sophistication.

The frontend evolution similarly suggests iterative enrichment. A naive UI would only fetch `/stats` on interval and render static counts. `frontend/src/components/Dashboard.jsx` does baseline fetch plus websocket stream plus delayed chart refresh logic to absorb backend aggregation timing. `frontend/src/components/Threats.jsx` includes refresh triggering, status polling, domain validation interactions, source breakdown display, and recent threat records. `frontend/src/components/Vault.jsx` supports dual modes (personal password mode and share-link mode), modal credential prompts, and file card lifecycle semantics. These are signs that the team matured from data display into operator workflow design.

Thinking matured in at least four concrete ways visible in code:

1. From passive logging to actionable telemetry  
   The background broadcaster in `api/websockets_manager.py` converts stored events into live UI updates, enabling real-time operations rather than post-facto inspection.

2. From static policy to refreshable intelligence  
   `api/threat_updater.py` plus `api/routers/threats.py` makes policy sources external and updatable, reducing stale defenses.

3. From ad hoc file handling to encrypted workflow  
   `api/routers/vault.py` delegates cryptographic primitives to `api/encryptor/main.cpp`, adding authenticated encryption and token-based retrieval patterns.

4. From single-runtime mindset to distributed component reasoning  
   `docker-compose.yml` and shared volumes indicate recognition that this system’s value comes from runtime cooperation, not from any one component alone.

Alternatives likely considered during this evolution include using a full external database, a message broker for events, and a monolithic language rewrite. The repository chose not to adopt those heavier alternatives yet, likely to preserve local deploy simplicity and educational transparency. SQLite in `api/database.py` and direct C sqlite integration in `proxy/main.c` keep setup friction low while proving architecture shape. That is a valid iteration strategy as long as schema discipline improves over time.

## 3) Full System Architecture

The architecture in this repository is no longer a simple three-box model. It is now a layered enforcement and control platform with six active architectural zones: an ingress enforcement zone, a shared persistence zone, an orchestration and policy zone, a real-time telemetry zone, an operator interaction zone, and a native cryptography zone. This layered reading is essential because many subtle bugs appear only at boundaries between zones and are invisible when a contributor reads one file in isolation.

The ingress enforcement zone is implemented primarily in `proxy/main.c` and secondarily in parser helpers `proxy/proxy_parse.c` and `proxy/proxy_parse.h`. The persistence zone is anchored by SQLite schema and runtime file sharing through `schema.sql`, `api/database.py`, and `docker-compose.yml` volume configuration. The orchestration and policy zone lives in `api/main.py`, `api/routers/threats.py`, `api/threat_updater.py`, and `api/routers/auth.py`. The telemetry zone spans `api/websockets_manager.py`, `api/routers/traffic.py`, and anomaly detection logic in `api/anomaly_engine.py` and `api/routers/anomaly.py`. The operator zone is implemented in `frontend/src/App.jsx` and feature components in `frontend/src/components`. The native cryptography zone is the C++ binary in `api/encryptor/main.cpp` invoked from Python routes in `api/routers/vault.py`.

This structure was not chosen for academic elegance alone. It is the result of internal decision pressure between speed and control. The project needs low-level network control that is difficult to do cleanly in high-level frameworks, but it also needs rapid endpoint iteration and user-facing workflows that are slower to ship in pure C/C++. The architecture therefore accepts cross-language boundaries and pays the operational complexity cost in exchange for practical delivery.

### 3.1 Ingress Enforcement Architecture: Deep Internal Design (`proxy/main.c`)

The ingress zone starts with a deliberate concurrency model. Instead of spawning one thread per accepted connection, `proxy/main.c` uses a bounded queue (`client_queue`) plus fixed worker threads (`NUM_THREADS`). In addition, it introduces a semaphore gate (`worker_sem`) to cap active processing bursts. This dual mechanism is an internal decision that balances two different overload risks. The queue protects accept-loop integrity and smooths short bursts. The semaphore protects downstream operations such as database writes and interception subprocess flows from unbounded concurrent contention. If only queue existed, workers could still saturate expensive branches. If only semaphore existed without queue coordination, accept path could degrade earlier.

The request path decision point is branch-first by protocol form. CONNECT requests are treated as tunnel candidates and use `handle_https(...)` with `select(...)` loop for bidirectional relay. Non-CONNECT requests are parsed and reconstructed through parser utilities. This split avoids the most common architectural mistake in beginner proxies, which is trying to handle all request shapes through one string manipulation path. That beginner approach fails quickly on HTTPS tunnels and fragmented headers. Here the split is explicit and maintainable, which is a strong internal decision.

Policy decisions are local and synchronous in `is_domain_blocked(...)`. The proxy intentionally avoids per-request RPC calls to API for policy checking. This is a latency and reliability choice. In a gateway, policy lookup must remain available even if API has temporary pressure. The tradeoff is schema coupling. The proxy query currently expects `is_active` semantics in `threats`, which means schema drift can silently disable blocking if contracts diverge. This is an edge-case class that architectural docs must highlight because it appears as “policy weakness” while root cause is “data contract mismatch.”

Logging is performed inside traffic path through `log_to_db(...)`. The code adds a mutex (`log_mutex`) around sqlite execution to reduce contention hazards. This is a practical stability decision, though it also serializes write sections and may become throughput bottleneck under high load. The internal decision here favors correctness and reduced lock errors over maximal parallel write throughput. That is the right default for prototype and moderate scale, but future high-load paths should consider write batching or a dedicated logging queue worker.

A distinctive sub-architecture is interception routing. When response headers indicate downloadable or binary payloads, proxy invokes interception helper path and vault integration instead of transparent pass-through. It determines interception candidates via header heuristics (`Content-Disposition`, selected MIME signatures) in `proxy/main.c`. This is intentionally heuristic rather than full deep content inspection. The reason is cost control. Full payload inspection and sandboxing would require much heavier compute and complexity. The current decision provides useful security behavior with lower engineering overhead, but false positives and false negatives are inevitable edge cases. False positives can interrupt normal file delivery and surprise users. False negatives can miss suspicious payloads due to fragmented headers or uncommon MIME labels.

Another internal decision is user-facing confirmation page generation after interception. Instead of silently dropping response, proxy returns an HTML confirmation indicating file was isolated. This improves operator understanding and avoids “download just failed” confusion. The edge case is when interception upload to API fails but confirmation still returns success-like message. A hardened architecture would condition confirmation on verifiable downstream persistence success.

### 3.2 Shared Persistence and Contract Layer (`schema.sql`, `api/database.py`, `api/models.py`)

The persistence architecture is a shared-file SQLite strategy with cross-language read/write. This decision is central to why this repository is approachable and fast to run locally. One mounted DB file allows C proxy, Python API, and background tasks to coordinate state without external database infrastructure. In `docker-compose.yml`, this is realized through the `netshield-data` volume mounted into both proxy and api services.

The strength of this decision is deployment simplicity and operational transparency. The weakness is that contract governance becomes critical because there is no migration service enforcing field compatibility automatically. The code currently includes mixed evidence of schema contract evolution. `schema.sql` still contains field names like `threat_category` and `date_added` in `threats`, while code paths in `api/models.py`, `api/threat_updater.py`, `api/routers/threats.py`, and `proxy/main.c` refer to `category`, `added_timestamp`, and `is_active`. This is an architectural edge case with high impact. If the runtime DB was initialized from older schema and not reconciled, policy queries and inserts can fail or silently underperform.

Internal decision logic appears to rely on `models.Base.metadata.create_all(...)` in `api/main.py` to fill missing structures. This helps bootstrap but does not fully solve column rename or type migration. The key architectural takeaway is that this persistence layer currently behaves like a shared mutable contract surface where strict migration discipline is needed for reliability.

A second design decision is using both ORM and raw sqlite access in API modules. `api/routers/traffic.py` uses ORM for traffic queries, while `api/routers/threats.py` frequently uses direct sqlite3 calls. This mixed mode is likely a pragmatic velocity choice: ORM for evolving models and direct SQL for quick operational queries and source-specific inserts. The tradeoff is cognitive overhead and risk of inconsistent assumptions.

### 3.3 API Orchestration and Security Control Plane (`api/main.py`, `api/routers/*`, `api/auth_utils.py`)

The API architecture has evolved from simple route host to active control plane. In `api/main.py`, initialization now includes authentication seeding and hash migration behavior for admin user via `auth_utils`. This is a meaningful internal shift. Earlier versions of such systems often leave authentication as future work. Here, auth is integrated with startup and route dependencies, which indicates architectural hardening intent.

Another key control-plane decision is middleware-based rate limiting in `api/main.py` (`RateLimiterMiddleware`). It uses simple in-memory sliding window keyed by client IP. This is a lightweight protection pattern suitable for single-instance deployment. The edge case is that this limiter is process-local and not distributed. In horizontally scaled deployments, each instance enforces independently, which can weaken global guarantees.

Route architecture is domain-sliced. `api/routers/auth.py` controls login/token lifecycle, `api/routers/traffic.py` exposes observability surfaces, `api/routers/threats.py` controls policy updates and checks, `api/routers/vault.py` handles secure file workflows, and `api/routers/anomaly.py` exposes anomaly telemetry. This modularity reduces accidental coupling and allows targeted hardening by domain.

Internal decision on access control is route-level dependency injection using `Depends(auth_utils.get_current_user)` in high-value endpoints. This is a practical middle-ground between global middleware auth and open access. It keeps route intent explicit. Edge case arises when a route accidentally omits dependency, creating inconsistent security posture. A future architectural improvement is policy linting or tests that verify all sensitive prefixes enforce auth consistently.

### 3.4 Real-Time Telemetry and Anomaly Architecture (`api/websockets_manager.py`, `api/anomaly_engine.py`, `api/routers/traffic.py`, `frontend/src/components/Dashboard.jsx`)

The telemetry architecture uses dual-channel delivery: baseline REST and incremental websocket stream. Baseline data endpoints in `api/routers/traffic.py` provide deterministic state snapshots for page load. Incremental websocket updates from `api/websockets_manager.py` provide near-real-time responsiveness. This hybrid pattern is a strong internal decision because pure websocket architectures can suffer state bootstrap race problems, while pure polling architectures suffer latency and overhead.

`poll_database_for_updates()` in `api/websockets_manager.py` runs periodic queries for rows with ID greater than `last_seen_id`. This is intentionally simple and robust for SQLite-backed systems. Alternatives include DB triggers, message brokers, or CDC pipelines. Those alternatives improve scalability but raise operational complexity significantly. The chosen approach likely reflects explicit decision to maximize reliability and readability first.

A subtle architectural edge case is backpressure behavior with many websocket clients. Current broadcaster loops through active connections and sends payloads sequentially. If one connection is slow or unstable, broadcast latency to others may increase. Future evolution could include per-connection queues or async gather patterns with timeout/error isolation.

Anomaly telemetry adds another layer. `frontend/src/components/Dashboard.jsx` now calls `/api/anomaly/analyze` via authenticated fetch and periodically refreshes anomaly cards. This creates a side-channel of intelligence distinct from raw traffic counters. The architecture decision here is to augment deterministic logs with heuristic signals. The tradeoff is model drift and false positive management. Operators need clear severity semantics and explanation fields, otherwise anomaly cards can reduce trust instead of improving it.

### 3.5 Threat Intelligence Lifecycle Architecture (`api/threat_updater.py`, `api/routers/threats.py`, `proxy/main.c`)

Threat architecture combines manual trigger with streaming parse ingestion. In `api/threat_updater.py`, feed retrieval uses `requests.get(..., stream=True)` and chunked insertion with `commit_batch(...)`. This is an internal decision oriented toward memory efficiency and SQLite responsiveness for large host files. Naive full-file parsing would be simpler code but risk large memory spikes and delayed commits.

The updater stores source metadata and writes telemetry summary into `threat_intel_stats`. This allows UI and API to expose not just domain count but update freshness. The decision to include telemetry table is important because policy pipelines without telemetry are operationally blind.

Threat refresh trigger in `api/routers/threats.py` uses background task and in-memory `sync_state` lock to prevent concurrent refresh runs in one process. This choice is simple and effective for single instance deployments. Edge case appears in multi-instance deployment where each process has independent sync_state and could run overlapping jobs. If scaling is introduced, this lock mechanism should be moved to shared coordination layer.

Enforcement coupling back into proxy remains immediate through shared DB lookup. That coupling is strength (fast propagation) and risk (schema mismatch impact). Architecture intentionally accepts this to avoid eventual-consistency delays in policy enforcement.

### 3.6 Vault and Crypto Architecture in Depth (`api/routers/vault.py`, `api/encryptor/main.cpp`, `proxy/vault_helper.c`)

Vault architecture uses orchestration layer in Python and cryptographic primitive layer in C++. The reason is separation of concerns and performance/control alignment. Python handles HTTP forms, metadata records, and response policies. C++ handles key derivation, authenticated encryption, and token integrity checks.

`api/encryptor/main.cpp` uses AES-256-GCM with PBKDF2 key derivation and HMAC-SHA256 for token signature flows. This is a strong cryptographic baseline compared to ad hoc schemes. Internal decision to keep output JSON machine-readable enables route-level status handling in `api/routers/vault.py`.

A key architectural edge case is contract strictness between subprocess exit code and stdout JSON status. Inconsistent handling between routes can produce ambiguous outcomes. For example, one route may rely on return code, another may parse JSON status. Hardened architecture should enforce both checks uniformly.

Vault lifecycle management now includes background cleanup in `api/main.py` via `cleanup_expired_vault_items()`. This is an important evolution from pure CRUD style. It acknowledges that encrypted file lifecycle has retention semantics and storage hygiene concerns. The edge case is cleanup race with active download requests. Proper locking or transactional retrieval markers reduce accidental deletion during in-flight transfer.

`proxy/main.c` also interacts with vault via interception helper integration (`vault_helper.h`/`vault_helper.c`). That means vault architecture is not just user-initiated via frontend; it can be traffic-initiated via proxy interception. This dual-ingress model is powerful but increases state and policy complexity, because records may represent user uploads, shared links, or intercepted payloads with different trust assumptions.

### 3.7 Operator Interface Architecture (`frontend/src/App.jsx`, `frontend/src/components/*`, `frontend/src/utils/api.js`)

Frontend architecture now includes authentication-gated shell in `frontend/src/App.jsx`. If token absent, login component renders; otherwise tabbed control panel is shown. This gate changes architecture from open dashboard to authenticated operations console.

`frontend/src/utils/api.js` centralizes authenticated fetch behavior (`authFetch`), which is an internal decision that reduces duplicated token header code and centralizes unauthorized handling semantics. This is better than scattered fetch calls in each component.

Dashboard architecture combines multiple data planes: websocket stream for log deltas, REST stats for richer aggregates, and periodic anomaly polling for heuristic signals. The reason is practical segmentation of data update frequencies and payload sizes. Edge case is overlapping refresh cycles causing transient UI inconsistency. For instance, a websocket log arrives and stats refetch lags, creating short-lived mismatch between table and counters.

Threats UI architecture favors operator control loop design with status polling, manual refresh trigger, and custom domain injection. Vault UI architecture supports dual mode workflows with explicit mode state (`shareMode`, `oneTime`) and modal-based password collection. These are deliberate UX decisions to make security state transitions explicit to users rather than hidden behind one-click automation.

### 3.8 Supporting and Emerging Architecture (`api/anomaly_engine.py`, `api/routers/anomaly.py`, `api/routers/auth.py`)

The repository now includes emerging modules beyond original baseline. `api/anomaly_engine.py` and `api/routers/anomaly.py` indicate expansion into behavior analytics. `api/routers/auth.py` and `api/auth_utils.py` indicate movement toward role-aware and token-based API protection. These additions change architecture from pure telemetry bridge into early-stage security operations platform.

Internal decision logic appears incremental rather than platform rewrite. New capabilities are added as modular routers and utilities while preserving existing flows. This is often the right way to evolve a live codebase because it limits regression risk. The tradeoff is temporary heterogeneity in style and contract rigor.

### 3.9 Architectural Alternatives Rejected or Deferred

The current architecture implicitly rejects or defers several alternatives. It defers a dedicated event broker such as Redis Streams or Kafka for telemetry fan-out, choosing DB polling instead. It defers a centralized external relational database, choosing shared SQLite for deployment simplicity. It defers full protocol-normalized reverse proxy frameworks, choosing custom C socket logic for control and educational transparency. It defers monolithic language unification, choosing best-fit language per layer.

Each deferment carries cost and value. Deferring broker keeps onboarding simple but caps scale ceiling. Deferring external DB keeps local setup trivial but increases schema drift risk. Deferring framework proxy keeps control high but increases responsibility for parser and transport edge cases. Deferring language unification preserves layer optimization but increases cross-language contract burden.

### 3.10 Architectural Risk Register for Contributors

First risk category is schema-contract risk across `schema.sql`, `api/models.py`, direct SQL statements in routes/updater, and proxy queries. Contributors should treat every schema change as cross-language change.

Second risk category is subprocess contract risk between `api/routers/vault.py` and `api/encryptor/main.cpp`. Contributors should enforce strict parsing and exit code agreement.

Third risk category is security posture drift where new routes may skip auth dependency enforcement. Contributors should check route-level protections consistently.

Fourth risk category is performance drift where new telemetry features increase polling and stats query cost. Contributors should measure query patterns before and after changes.

Fifth risk category is interception correctness drift where file-type heuristics and user confirmation behavior diverge from actual vault persistence outcomes.

### 3.11 Final Architecture Interpretation

This architecture should be interpreted as intentionally pragmatic and layered, not accidental and fragmented. It has clearly identifiable core lanes and increasingly explicit security/ops layers. The next maturity step is contract hardening, not architectural replacement. Most future reliability gains will come from schema governance, subprocess protocol strictness, and distributed-safe control semantics, while preserving the current strengths of low-friction deployment and high observability.

## 4) Data Flow (Step by Step, End to End)

### 4.1 Traffic Analytics Flow: Input to Dashboard

The flow begins at network ingress into proxy listen socket in `proxy/main.c:main()`. Accepted client sockets are enqueued and consumed by workers. A worker receives request bytes and determines request type. For CONNECT, it extracts destination host/port, checks policy via DB query, and either denies with 403 or establishes remote connection and relays tunnel bytes. For non-CONNECT, it parses request via parser utilities, checks policy, forwards if allowed, and may apply interception heuristics based on response headers.

Regardless of allow/deny outcome, the proxy writes event data to `traffic_logs` through `log_to_db(...)`. This is the first key transformation: raw socket interaction becomes structured telemetry record. The table row includes dimensions needed by later layers: domain, method, status code, request size, response size, blocked state, client IP, and timestamp.

In API process, background task `poll_database_for_updates()` in `api/websockets_manager.py` periodically queries for records whose ID is greater than `last_seen_id`. New rows are transformed into JSON payload shape with explicit keys and timestamp ISO formatting. That is second major transformation: DB row model becomes websocket event message. The same loop computes aggregated counts for total, blocked, and allowed and emits a stats update payload.

Frontend dashboard component `frontend/src/components/Dashboard.jsx` opens websocket and handles incoming event types. On `new_log`, it prepends event to local logs state and truncates list to bounded size. On `update_stats`, it updates counter cards and triggers chart refresh from `/api/traffic/chart`. The chart endpoint in `api/routers/traffic.py` performs another transformation: row-level events over last 24 hours are bucketed into hourly allowed/blocked counts. Frontend then renders these in Recharts area chart.

Output is therefore not one thing. There are multiple outputs at different abstraction levels: immediate proxy response to client, persistent event in DB, live event in websocket stream, aggregated chart data via HTTP endpoint, and visualized metrics in dashboard UI.

### 4.2 Threat Intelligence Flow: Source Feed to Enforcement

The flow starts with operator action in `frontend/src/components/Threats.jsx`, which posts to `/api/threats/refresh`. Route handler in `api/routers/threats.py` schedules background task `bg_sync_threats`. That task calls `threat_updater.update_threats()` in `api/threat_updater.py`.

Updater fetches source text files from configured URLs. It parses lines, filters comments and non-domain entries, maps to source/category metadata, and builds insertion tuple list. Then it writes tuples into `threats` table using `INSERT OR IGNORE` style behavior. It also records sync metrics in `threat_intel_stats`. This is transformation from unstructured feed text to normalized policy records and operational metadata records.

Once written, these records become immediately available to proxy policy checks because proxy reads same DB file mounted through shared volume path. No proxy restart is required. The enforcement decision function in `proxy/main.c` queries threats table for domain match and active flag conditions. Thus policy source updates propagate into runtime request behavior through shared persistence boundary.

Threat UI continues polling `/api/threats/status` and `/api/threats/stats` to display sync progress and resulting domain totals/source breakdown. That closes operator feedback loop and allows verification that update action had measurable outcome.

### 4.3 Vault Personal Flow: File Upload to Decrypt

In personal mode UI (`frontend/src/components/Vault.jsx`), user selects file and enters password via modal. Frontend submits multipart form to `/api/vault/upload` route in `api/routers/vault.py`. API receives uploaded file stream, writes temporary cleartext file under `VAULT_DIR`, then invokes native binary `encryptor` with mode `encrypt` and user password.

C++ binary in `api/encryptor/main.cpp` derives encryption key using PBKDF2 with random salt, generates random IV, encrypts file data using AES-256-GCM, and writes encrypted output with appended authentication tag. Binary emits JSON metadata to stdout containing salt/hash/status fields. API parses this output, stores vault metadata row in DB via `models.VaultFile`, removes temporary cleartext file, and returns success payload with file identifier.

When user requests decrypt, frontend posts `file_id` and password to `/api/vault/decrypt`. API locates metadata row, invokes binary in decrypt mode, and if successful returns `FileResponse` with decrypted output file. Frontend then converts response blob into downloadable browser link.

Transformations in this flow include binary-to-structured API metadata, plaintext-to-ciphertext file state transition, and API response-to-browser download action.

### 4.4 Vault Share Flow: Share Generation to One-Time Retrieval

In share mode UI, frontend posts file and expiry hours to `/api/vault/share/generate`. API encrypts uploaded file using server master password and then calls binary `sign_token` mode with file_id, expiry, and secret. Binary returns token string. API stores vault metadata with token and expiry timestamp and returns share URL.

Later, consumer accesses `/api/vault/share/download/{token}`. API verifies token by invoking binary `verify_token`. If valid and not expired, API queries vault record by `file_id`, checks one-time state, marks as retrieved, decrypts with master password, and returns file response.

This flow blends stateless cryptographic validation with stateful one-time enforcement. Stateless token proves integrity and expiry; stateful DB flag enforces single retrieval semantics across requests.

## 5) Trade-offs (Scalability vs Simplicity, Performance vs Development Speed)

NetShield’s current architecture intentionally prefers implementation clarity and local reproducibility over maximum distributed scalability. SQLite shared file design in `api/database.py` and `proxy/main.c` is a textbook example. It removes operational burden of external DB deployment and allows direct cross-language interoperability. This accelerates development and onboarding. The tradeoff is write concurrency limitations and stronger coupling to shared-schema correctness.

Polling design in `api/websockets_manager.py` is another simplicity-first choice. It avoids introducing Kafka, Redis pubsub, or DB trigger-notification complexity. This is excellent for a focused product and educational setting. The tradeoff is periodic query overhead and less precise event immediacy under very high throughput. A future event-bus architecture can improve scalability but would increase infrastructure complexity and operational surface area.

Subprocess bridge from Python routes to C++ binary in `api/routers/vault.py` and `api/encryptor/main.cpp` favors modular clarity and language separation. It allows crypto module to remain standalone and testable at command-line level. The tradeoff is process spawn cost and stricter need for robust output contract parsing. A direct binding could improve throughput but would reduce build simplicity and raise packaging complexity.

Proxy design with worker thread pool in `proxy/main.c` is performance-aware but not maximum-performance architecture. It is easier to understand than complex asynchronous event engines, which improves development speed and maintainability for the current team profile. The tradeoff is that extreme scale workloads may need different concurrency primitives or event-loop models.

Frontend local-state architecture in `frontend/src/components/*` accelerates feature iteration and keeps files approachable. The tradeoff is duplicated async patterns and eventual complexity in cross-component state synchronization if product scope grows. Adopting shared data hooks or state library later would improve scalability of UI complexity at cost of upfront abstraction investment.

Threat ingestion route-triggered model in `api/routers/threats.py` gives explicit operator control and avoids scheduler dependencies. The tradeoff is freshness relies on manual actions unless background scheduling is added. For controlled lab contexts, this is acceptable. For production continuous defense, scheduled and monitored updates are preferable.

Schema evolution strategy currently reflects transition from raw SQL-first toward ORM-plus-SQL mixed mode. This accelerates development by allowing incremental migration without big-bang rewrite. The tradeoff is drift risk and higher cognitive overhead. The long-term resolution is formal migrations and strict contract validation.

Security hardening tradeoff is also visible. The code optimizes for demonstrable workflow completeness first, then expects iterative hardening. For example, permissive CORS in `api/main.py` and shell command construction in proxy interception path simplify early integration and testing. The tradeoff is increased risk profile until hardened. In educational and prototype phases this may be acceptable, but production transition requires deliberate remediation roadmap.

Overall, the architecture repeatedly chooses a “teach + build quickly + integrate deeply” strategy over “optimize every axis immediately.” That strategy is valid if the team acknowledges and actively manages the upgrade path.

## 6) Exact Problem NetShield Solves, Domain Context, and Real-World Scenarios

NetShield solves a very specific integration problem that appears repeatedly in practical network defense environments. The exact problem is not simply blocking domains, and it is not simply showing traffic charts, and it is not simply encrypting files. The exact problem is how to build one cohesive system where network requests can be examined at ingress, policy decisions can be applied immediately, all outcomes can be persisted for evidence and analysis, and sensitive payloads can be handled through controlled cryptographic workflows without jumping across multiple disconnected tools. This definition is important because many teams believe they solved this class of problem when they only solved one slice of it.

The project belongs primarily to the domain of network security engineering and gateway policy enforcement, with substantial overlap into proxy filtering, SOC telemetry pipelines, threat intelligence operations, and secure artifact handling. You can trace this domain blend directly in the repository structure and runtime composition. The gateway enforcement domain is embodied in `proxy/main.c`, which handles socket ingress and request-level decisions. The telemetry and control domain is embodied in `api/routers/traffic.py`, `api/websockets_manager.py`, and `frontend/src/components/Dashboard.jsx`. The threat intelligence domain is embodied in `api/threat_updater.py` and `api/routers/threats.py`. The secure artifact and cryptography domain is embodied in `api/routers/vault.py` and `api/encryptor/main.cpp`. The runtime coupling of these domains is declared in `docker-compose.yml`, which mounts shared persistence and vault storage across services.

A realistic malicious traffic scenario starts with a client request passing through the proxy. In `proxy/main.c`, the worker parses host data and calls `is_domain_blocked(...)` against the shared `threats` table. If a known malicious or policy-blocked domain appears, the proxy responds with a denial and writes a structured event into `traffic_logs` through `log_to_db(...)`. The API telemetry path in `api/websockets_manager.py` then detects this new row and broadcasts it to connected dashboards, while aggregate endpoints in `api/routers/traffic.py` make the event visible in counters and trend views. The operator can now see not only that a block happened, but where and when it happened, and how it affects overall traffic posture.

A realistic filtering and governance scenario starts with policy updates. The operator triggers refresh in `frontend/src/components/Threats.jsx`, which calls `/api/threats/refresh` handled in `api/routers/threats.py`. The updater in `api/threat_updater.py` streams public source feeds, parses domains, and inserts new policy entries. Because proxy and API share the same SQLite file via the `netshield-data` volume configured in `docker-compose.yml`, new block entries become enforceable quickly without requiring complicated distributed synchronization logic.

A realistic control-system scenario around potentially dangerous payloads starts when binary or attachment traffic is observed by proxy heuristics in `proxy/main.c`. If interception criteria match, the system routes content into vault workflows, where API endpoints in `api/routers/vault.py` orchestrate encryption and metadata while native crypto in `api/encryptor/main.cpp` performs AES-GCM encryption and token signing primitives. This means the system does not only detect risky transport behavior; it transitions suspicious artifacts into controlled storage with retrieval policy semantics.

The reason this problem is hard is that each subproblem has different engineering constraints and those constraints conflict. Low-level request handling favors systems code and strict resource control, which you see in `proxy/main.c`. Service orchestration and rapid policy iteration favor framework-driven backend code, which you see in `api/main.py` and routers. Real-time operator interaction favors frontend state and incremental rendering, which you see in `frontend/src/components/Dashboard.jsx`. Cryptographic correctness favors explicit native primitives, which you see in `api/encryptor/main.cpp`. Building these separately is easy. Building them as one reliable end-to-end control loop is hard because every boundary adds contract risk.

Another reason this problem is hard is that security systems are punished more for silent failures than for obvious crashes. If the UI looks healthy but policy table schema drift causes lookup mismatch, the system may “run” while failing its core mission. That risk is visible when comparing `schema.sql`, `api/models.py`, direct SQL usage in `api/routers/threats.py`, and lookup assumptions in `proxy/main.c`. The challenge is not only coding features but maintaining cross-language contract integrity under iteration.

It is valid to ask why not use existing tools. Existing tools absolutely cover individual slices, but fail to provide an integrated, inspectable, end-to-end control loop without immense complexity. 

- **Nginx / HAProxy proxying:** Great for reverse proxying, but lack native, inline threat feed capabilities and application-specific telemetry out of the box. You'd need complex Lua scripts or external auth subrequests.
- **Pi-hole / AdGuard (DNS filtering):** Excellent for network-wide blocking, but operates strictly at the DNS level. They provide no HTTP-level visibility, cannot distinguish between API paths, and cannot intercept/vault specific malicious payloads.
- **SIEM Systems (Splunk, ELK):** Excellent for dashboarding and post-facto analysis, but they are read-only. They analyze what already happened but cannot act as inline enforcement proxies.
- **Standalone Vaults (HashiCorp, Bitwarden):** Strong for storing generic secrets, but lack automated traffic interception and integrated file-quarantine lifecycles out of the box.

NetShield fills the gap by combining inline enforcement with deep observability and immediate payload quarantining, avoiding the operational friction of stitching these four disparate enterprise tools together.

Another practical reason not to rely solely on existing tools in this context is customization speed for integrated workflows. For example, in this codebase it is possible to change how blocked events are represented in DB, how live dashboard metrics are computed, and how intercepted payloads are vaulted, all within one repository and one deployment topology. Doing the same across three external products usually means custom connectors, proprietary APIs, and operational coupling that is harder to reason about than direct code.

The specific gap NetShield fills can therefore be stated precisely. It fills the gap between isolated security controls and an integrated, inspectable, end-to-end control loop that combines gateway filtering, live observability, and cryptographically controlled artifact handling in a single deployment model. It also fills a pedagogical gap by exposing each layer in source form rather than hiding critical behavior behind opaque product boundaries.

## 7) Part 2: Initial Idea to Final System Reconstruction

The most plausible naive idea behind this system is that blocking traffic is enough. In that naive phase, a developer might focus on writing a proxy that can deny known hosts and consider the job done. The immediate assumption behind that idea is that enforcement alone equals security success. That assumption turns out to be wrong in operations. Without visibility and evidence, teams cannot distinguish policy effectiveness from random network noise, and they cannot justify policy changes with confidence.

In this repository, the shift beyond naive proxy-only thinking is visible in the persistence and telemetry pipeline. The proxy does not only decide; it logs each decision via `log_to_db(...)` in `proxy/main.c`. The API does not only expose static endpoints; it runs a live polling-and-broadcast loop in `api/websockets_manager.py`. The frontend does not only poll occasionally; it opens websocket sessions in `frontend/src/components/Dashboard.jsx` and merges stream updates into current state. This sequence indicates a matured assumption: enforcement is necessary but insufficient unless the outcome is observable.

A second naive assumption is that blocklists can be static. In early prototypes, teams hardcode malicious domains or import one-time files manually. That model fails quickly because threat landscapes change daily and static lists decay. The matured design in this codebase introduces explicit feed ingestion in `api/threat_updater.py` and operational controls in `api/routers/threats.py` plus `frontend/src/components/Threats.jsx`. The assumption changes from “policy is config” to “policy is a lifecycle.”

A third naive assumption is that file security can be deferred. Teams often postpone secure artifact handling and leave intercepted or uploaded files in unstructured storage. The matured design here introduces vault workflows in `api/routers/vault.py` with native cryptographic processing in `api/encryptor/main.cpp`. The assumption changes from “file handling is an implementation detail” to “artifact lifecycle is a first-class security concern.”

A fourth naive assumption is that one language should do everything for simplicity. The codebase shows a different evolution path. Traffic-plane tasks remain in C for explicit socket control in `proxy/main.c`. Service and policy orchestration are in Python (`api/routers/*.py`, `api/main.py`). Operator UX remains in React (`frontend/src/components/*`). Cryptographic primitives live in C++ (`api/encryptor/main.cpp`). This indicates matured internal reasoning: architectural simplicity does not always mean language unification. In this project, simplicity is framed as clear responsibility boundaries with explicit contracts.

The idea evolved further as operational constraints appeared. Authentication and basic rate limiting were introduced in API control plane (`api/main.py`, `api/routers/auth.py`, `api/auth_utils.py`). Anomaly analysis was added as an emerging intelligence layer (`api/anomaly_engine.py`, `api/routers/anomaly.py`, consumed in `frontend/src/components/Dashboard.jsx`). Cleanup routines for vault lifecycle were introduced in startup background tasks in `api/main.py`. These additions suggest the system is moving from prototype utility into controlled operations platform.

The assumptions that were wrong and got corrected can be summarized in narrative terms. The first wrong assumption was that blocking alone delivers value; corrected by telemetry and live visualization. The second wrong assumption was that policy can be static; corrected by refreshable threat ingestion pipelines. The third wrong assumption was that artifact handling can be ad hoc; corrected by encrypted vault lifecycle. The fourth wrong assumption was that single-stack implementation is always best; corrected by domain-specific language allocation and explicit cross-boundary orchestration.

The final system, as currently implemented, is therefore a converged design where each layer exists because earlier assumptions failed under practical conditions. This historical reconstruction is visible in the coexistence of legacy directories (`Proxy server/`, `encrypty/`) and current runtime topology (`proxy/`, `api/`, `frontend/` wired through `docker-compose.yml`).

## 8) Part 3: Core Mental Model (Simple Terms, Full Traceability)

The simplest correct mental model is this. A request enters the proxy. The proxy decides whether the request should pass or be blocked based on current policy data. The proxy records what happened. The API turns recorded events into queryable and streamable telemetry. The frontend renders telemetry and allows operators to update policy and manage secure file workflows. The vault subsystem encrypts and controls sensitive artifacts through explicit retrieval semantics.

From start to end for traffic, the flow begins in `proxy/main.c:main()` where socket accepts feed a worker queue. A worker in `proxy/main.c:worker_thread(...)` reads request bytes and branches on request type. For CONNECT requests, it extracts host and checks policy via `is_domain_blocked(...)`. For non-CONNECT, it parses via `proxy/proxy_parse.c` helpers and checks policy on parsed host. If blocked, it returns denial and logs blocked event. If allowed, it forwards upstream, optionally inspects response for intercept conditions, then logs outcome. This is the core request pipeline abstraction: ingress, classify, decide, act, record.

The next abstraction is event materialization. The record written by proxy into `traffic_logs` is the canonical event artifact. The API in `api/websockets_manager.py` polls for new canonical events and emits websocket event messages. The API in `api/routers/traffic.py` also serves query-based aggregate views. This means one canonical event stream supports both real-time and historical abstractions.

The operator mental model in frontend follows this. `frontend/src/components/Dashboard.jsx` gets a baseline state via REST then keeps state alive via websocket deltas. `frontend/src/components/Threats.jsx` manipulates policy lifecycle through refresh/check/add endpoints. `frontend/src/components/Vault.jsx` manipulates asset lifecycle through upload/share/decrypt endpoints. `frontend/src/App.jsx` gates these operations behind authentication token state.

Policy abstraction in this system is a domain table plus lifecycle controls. The table is `threats` (schema in `schema.sql`, ORM mapping in `api/models.py`). Lifecycle controls are feed update and manual edits in `api/threat_updater.py` and `api/routers/threats.py`. Enforcement consumption is local lookup in `proxy/main.c`. This three-part structure is the core filter pipeline abstraction: source, state, enforce.

Vault abstraction in this system is orchestration plus primitive engine. Orchestration lives in `api/routers/vault.py`. Primitive engine lives in `api/encryptor/main.cpp`. Metadata and state gating live in `api/models.py` and DB tables. Frontend workflows in `frontend/src/components/Vault.jsx` drive user interactions. This is the core secure artifact pipeline abstraction: ingest, encrypt, store metadata, authorize retrieval, decrypt on demand, and retire based on policy.

The pipeline abstraction for anomaly signals is emerging but clear. Traffic events are generated by proxy and persisted in DB. Anomaly engine logic (`api/anomaly_engine.py`) derives higher-order signals from event patterns. API route (`api/routers/anomaly.py`) exposes those signals. Dashboard (`frontend/src/components/Dashboard.jsx`) renders anomaly alerts. This creates a second-order intelligence stream built on top of first-order traffic events.

The final “simple” mental model, expressed in one sentence with file traceability, is this: `proxy/main.c` produces policy-decided network events into shared SQLite defined by `schema.sql`, `api/main.py` plus routers and websocket manager transform those events into operational control surfaces, and `frontend/src/components/*` allows authenticated operators to observe, adjust, and secure the system state end-to-end.

---

# PART 2: SYSTEM ARCHITECTURE (VERY DEEP)

## Component Map (Top-Level)

- **Proxy Layer**
  - Files: `proxy/main.c`, `proxy/vault_helper.c`, `proxy/vault_helper.h`, `proxy/Dockerfile`, `proxy/Makefile`
- **Request Parsing Layer**
  - Files: `proxy/proxy_parse.c`, `proxy/proxy_parse.h`, parser call sites in `proxy/main.c`
- **Rule Engine / Filtering Layer**
  - Files: `proxy/main.c` (`is_domain_blocked`, request branches), `api/threat_updater.py`, `api/routers/threats.py`, `schema.sql`, `api/models.py`
- **Logging / Storage Layer**
  - Files: `proxy/main.c` (`log_to_db`), `schema.sql`, `api/database.py`, `api/models.py`, `api/routers/traffic.py`, `api/websockets_manager.py`
- **Config / Control Layer**
  - Files: `docker-compose.yml`, `.env`, `api/main.py`, `api/routers/auth.py`, `api/auth_utils.py`, `frontend/src/App.jsx`, `frontend/src/utils/api.js`

---

## 2.1 Proxy Layer

### Responsibility

- Accept network traffic from clients at gateway port.
- Build request execution pipeline (receive, classify, enforce, forward/deny, log).
- Execute transport-level behavior for HTTP and HTTPS tunnel requests.
- Trigger interception-to-vault flow when content heuristics match.

### Internal Working

- **Ingress and concurrency**
  - `proxy/main.c:main()` creates listening socket, binds `PROXY_PORT`, and accepts clients.
  - Accepted sockets are pushed into bounded queue via `enqueue(...)`.
  - Worker threads (`NUM_THREADS`) pull sockets with `dequeue(...)`.
  - `worker_sem` limits active concurrent worker processing for overload control.
- **Per-request execution**
  - Worker reads request bytes (`recv`).
  - Branches into CONNECT or non-CONNECT flow.
  - Applies block decision (`is_domain_blocked(...)`).
  - Sends response or forwards to upstream host.
  - Logs to DB (`log_to_db(...)`).
- **Interception integration**
  - For non-CONNECT responses, inspects headers for download/binary signals.
  - Invokes vault interception helper (`intercept_and_vault` via `vault_helper.c`).
  - Returns interception confirmation HTML response if interception path activated.

### Data Structures Used

- **Queue state**
  - `int client_queue[MAX_CONNECTIONS]`
  - `queue_head`, `queue_tail`, `queue_count`
- **Sync primitives**
  - `pthread_mutex_t queue_mutex`, `pthread_cond_t queue_cond`
  - `pthread_mutex_t log_mutex`
  - `sem_t worker_sem`
- **Network buffers**
  - `char buffer[MAX_BYTES]`, `resp_buffer[MAX_BYTES]`
- **Decision flags**
  - `int is_blocked`, `int should_intercept`

### Why Designed This Way

- Bounded queue + worker pool prevents unbounded thread creation under burst traffic.
- Local DB lookup avoids per-request API network dependency and keeps decisions low-latency.
- CONNECT tunnel handling with `select` preserves HTTPS compatibility without TLS termination complexity.
- Interception kept in proxy because proxy is the only component that sees raw transit response headers/body in real time.

### Alternatives Rejected

- **Alternative:** Thread per connection.
  - **Rejected because:** memory/scheduling instability under high concurrent load.
- **Alternative:** Async/event-loop rewrite in C for all flows.
  - **Rejected because:** significantly higher complexity for current scope and maintainability profile.
- **Alternative:** Proxy asks API for every policy decision.
  - **Rejected because:** introduces additional network hop and API availability dependency in critical path.
- **Alternative:** No interception logic in proxy.
  - **Rejected because:** would lose automatic secure isolation flow for suspicious/download payloads.

---

## 2.2 Request Parsing Layer

### Responsibility

- Convert raw HTTP request bytes into structured request object fields.
- Allow safe header manipulation before forwarding upstream.
- Rebuild forwardable HTTP request text from parsed representation.

### Internal Working

- Parsing functions are defined in `proxy/proxy_parse.c` with interfaces in `proxy/proxy_parse.h`.
- In `proxy/main.c`, non-CONNECT traffic creates a `ParsedRequest` and calls `ParsedRequest_parse(...)`.
- Headers are normalized and set (`Connection: close`, `Host` if missing).
- Request is reconstructed using `ParsedRequest_unparse(...)` before upstream send.

### Data Structures Used

- `struct ParsedRequest`
  - Fields include method, protocol, host, port, path, version, header list.
- `struct ParsedHeader`
  - key/value pairs for HTTP headers.
- Dynamic header storage in parser internals with reallocation behavior.

### Why Designed This Way

- Parsing into a structure allows policy and forwarding logic to operate on known fields (host/path/method) instead of brittle string slicing.
- Header rewrite capability is needed to enforce connection behavior and avoid hanging keep-alive semantics in proxy path.
- Structured unparse simplifies forward compatibility compared to ad-hoc request string creation.

### Alternatives Rejected

- **Alternative:** Raw passthrough of incoming bytes.
  - **Rejected because:** poor control over host extraction and header adjustments.
- **Alternative:** Full third-party HTTP parser library integration.
  - **Rejected because:** added dependency complexity and reduced educational transparency.
- **Alternative:** Minimal custom regex parsing.
  - **Rejected because:** fragile against header/order variations and malformed request handling.

---

## 2.3 Rule Engine / Filtering Layer

### Responsibility

- Determine whether a target domain should be blocked or allowed.
- Maintain and update blocklist intelligence from external feeds and operator actions.
- Provide deterministic enforcement outcome at request time.

### Internal Working

- **Runtime check path**
  - `proxy/main.c:is_domain_blocked(...)` queries `threats` table with prepared statement.
  - Normalizes leading `www.` variant to improve lookup hit quality.
- **Policy population path**
  - `api/threat_updater.py` pulls and parses feeds, commits batches into `threats`.
  - `api/routers/threats.py` supports manual additions (`/add`) and refresh orchestration (`/refresh`).
- **Control and observability**
  - Threat stats/status/recent routes in `api/routers/threats.py` expose policy pipeline state.
  - UI in `frontend/src/components/Threats.jsx` triggers updates and checks domains.

### Data Structures Used

- DB table `threats` (`schema.sql`, `api/models.py:Threat`).
- Feed definitions dict in `api/threat_updater.py:FEEDS`.
- In-memory sync state dict in `api/routers/threats.py:sync_state`.
- Batch insert lists in `api/threat_updater.py`.

### Why Designed This Way

- Rule decisions must be local and cheap in proxy path; database-backed lookup is predictable.
- Feed ingestion is separated to API to keep network IO and parsing complexity out of proxy.
- Manual rule injection route supports urgent operator actions without waiting for external feed updates.

### Alternatives Rejected

- **Alternative:** Hardcoded static blocklist file loaded by proxy only.
  - **Rejected because:** stale policy and poor operational update workflow.
- **Alternative:** External threat intel microservice queried at request time.
  - **Rejected because:** latency and availability coupling in enforcement path.
- **Alternative:** In-memory rules only (no persistence).
  - **Rejected because:** no durability, no cross-service visibility, and restart loss.

---

## 2.4 Logging / Storage Layer

### Responsibility

- Persist traffic decisions and policy state in shared durable form.
- Serve analytics endpoints and stream updates to UI.
- Act as cross-language contract surface between C proxy and Python API.

### Internal Working

- Proxy writes each processed request outcome through `proxy/main.c:log_to_db(...)`.
- SQLite schema declared in `schema.sql`; ORM view in `api/models.py`.
- API connects via `api/database.py` session factory and exposes analytics in `api/routers/traffic.py`.
- Background websocket publisher `api/websockets_manager.py` polls `traffic_logs` for new IDs and broadcasts.

### Data Structures Used

- `traffic_logs` table (event records).
- `threats` table (policy records).
- `system_stats` table (runtime telemetry key-values).
- `threat_intel_stats` table (feed update metrics).
- ORM models:
  - `TrafficLog`, `Threat`, `SystemStat`, `ThreatIntelligenceStat`, `VaultFile`, `User`.

### Why Designed This Way

- Shared SQLite file minimizes deployment complexity and supports direct C + Python interoperability.
- Append-style traffic log table supports both historical query and near-real-time stream generation.
- Background polling design avoids dependency on external brokers while still enabling live UI behavior.

### Alternatives Rejected

- **Alternative:** Proxy logs to file and API tails file.
  - **Rejected because:** brittle parsing, rotation complexity, and weaker queryability.
- **Alternative:** Event queue/broker first architecture.
  - **Rejected because:** infrastructure overhead for current scale and development phase.
- **Alternative:** Dedicated external DB from day one.
  - **Rejected because:** heavier operational setup for local-first workflow.

---

## 2.5 Config / Control Layer

### Responsibility

- Define runtime topology, ports, shared storage, and secrets.
- Enforce access boundaries for control endpoints.
- Provide operational controls for sync, authentication, and session behavior.

### Internal Working

- Runtime graph and mount topology defined in `docker-compose.yml`.
- Environment defaults and overrides from `.env` and compose `environment`.
- API startup in `api/main.py` performs:
  - DB bootstrap
  - admin seed/migration
  - middleware install (rate limiting + CORS)
  - background tasks (websocket poller + vault cleanup)
- Auth flow handled in `api/routers/auth.py` and `api/auth_utils.py`.
- Frontend token-gated shell in `frontend/src/App.jsx`; authenticated requests via `frontend/src/utils/api.js`.

### Data Structures Used

- Environment key/value map:
  - `DB_PATH`, `PROXY_PORT`, `API_PORT`, `SERVER_SECRET`, `SERVER_MASTER_PASSWORD`, `ADMIN_PASSWORD`, etc.
- Token storage in browser local storage (`netshield_token` key).
- In-memory middleware rate-limit map (`api/main.py` requests dictionary keyed by client IP).

### Why Designed This Way

- Compose-based control gives reproducible local and staging behavior.
- Env-driven secrets and ports keep code static while runtime configuration remains flexible.
- Route-level auth dependencies provide explicit control over sensitive endpoints.

### Alternatives Rejected

- **Alternative:** Hardcoded secrets and ports in code.
  - **Rejected because:** insecure and operationally inflexible.
- **Alternative:** No authentication in operator API.
  - **Rejected because:** policy manipulation and vault operations are sensitive.
- **Alternative:** Full enterprise IAM integration immediately.
  - **Rejected because:** complexity beyond current product maturity stage.

---

## DATA FLOW (CRITICAL)

## Canonical Trace

- **Client -> Proxy -> Parsing -> Rule Engine -> Decision -> Response**

### Stage 1: Client to Proxy Ingress (`proxy/main.c`, `docker-compose.yml`)

- The lifecycle starts when a client configured to use the gateway sends traffic to the proxy port declared in `docker-compose.yml` (`${PROXY_PORT:-8888}`).
- In `proxy/main.c:main()`, the server loop accepts sockets and immediately hands them to `enqueue(...)` instead of processing inline, which is an intentional decision to keep `accept` hot and avoid head-of-line blocking in the listener.
- A critical internal decision here is bounded admission: `client_queue` is finite (`MAX_CONNECTIONS`), and overflow leads to immediate socket close. This protects process stability by rejecting overload early instead of accepting work that cannot be processed.
- **Transformation at this stage**:
  - Kernel-level connection state becomes a queue item (`int client_socket`) in user-space scheduling structures.
- **Edge cases**:
  - Traffic bursts can overflow the queue and cause hard rejections; this is expected protective behavior, not a crash.
  - If the port is wrong or not exposed, there is no app-layer fallback; request never enters system logic.
  - If proxy process is healthy but all workers are saturated, enqueue can still accept until queue cap, then drops.

### Stage 2: Worker Activation and Request Classification (`proxy/main.c`)

- `worker_thread(...)` calls `dequeue(...)`, then `sem_wait(&worker_sem)`. The queue controls waiting work, while the semaphore controls concurrently active processing. This dual limit is an internal guardrail against CPU, socket, and DB pressure spikes.
- Worker then reads bytes with `recv(...)` and classifies by prefix (`CONNECT` vs non-CONNECT).
- Client identity context is extracted via `getpeername(...)` + `inet_ntop(...)`, populating a telemetry dimension used later in `traffic_logs.client_ip`.
- **Transformation at this stage**:
  - Generic connection descriptor becomes protocol-classified request context plus enriched metadata (client IP, first payload chunk).
- **Edge cases**:
  - Partial first reads may not contain full headers; this can cause parse failure downstream for non-CONNECT.
  - Empty/failed `recv` causes early exit without full request semantics.
  - Extremely slow clients may hit configured socket timeout (`set_socket_timeout`) and terminate path.

### Stage 3: Parsing and Normalization (HTTP path) (`proxy/proxy_parse.c`, `proxy/proxy_parse.h`, `proxy/main.c`)

- For non-CONNECT traffic, `ParsedRequest_create()` allocates request object and `ParsedRequest_parse(...)` converts raw bytes into structured fields.
- Proxy then normalizes specific headers:
  - Sets `Connection: close` to simplify lifecycle and avoid long keep-alive complexity.
  - Ensures `Host` header exists when `req->host` is known.
- Parsed request is reconstructed via `ParsedRequest_unparse(...)` into `forward_buf` before upstream send.
- **Internal decision rationale**:
  - Normalization and re-unparse avoids brittle forwarding of malformed or inconsistent headers and creates a deterministic forwarding shape.
  - Explicitly closing connection reduces complexity in worker lifecycle at cost of some performance.
- **Transformation at this stage**:
  - Raw client bytes -> structured request object -> normalized outbound HTTP wire text.
- **Edge cases**:
  - Parser failure path currently exits silently from request processing branch with limited explicit client feedback.
  - Non-standard methods or malformed request lines may fail parse and reduce observability fidelity.
  - Path or host missing fields can propagate as defaults, potentially degrading downstream analytics quality.

### Stage 4: Rule Evaluation (`proxy/main.c`, `schema.sql`, `api/threat_updater.py`, `api/routers/threats.py`)

- Blocking decision is made in `proxy/main.c:is_domain_blocked(...)` through a prepared SQL query against `threats`.
- Domain normalization strips leading `www.` into `target`, then checks both normalized and original variants.
- Policy table population happens asynchronously in API control plane:
  - Bulk updates via `api/threat_updater.py:update_threats()`.
  - Manual overrides via `api/routers/threats.py:/add`.
- **Internal decision rationale**:
  - Policy evaluation is local to proxy process to avoid per-request network RPC dependency.
  - Prepared statements are used for lookup path to reduce injection risk at decision boundary.
- **Transformation at this stage**:
  - Host identifier -> policy bit (`blocked` true/false) for branch control.
- **Edge cases and contract risks**:
  - Schema drift between `schema.sql` and runtime assumptions (`category` vs `threat_category`, `is_active`) can silently degrade enforcement.
  - Domain canonicalization is basic; subdomain matching beyond direct equivalence is limited.
  - Internationalized domains/punycode normalization is not fully handled, risking bypass or false miss.

### Stage 5: Decision Execution Branches (`proxy/main.c`)

- **Blocked branch**:
  - Proxy writes denial response (`HTTP/1.1 403 Forbidden`).
  - Immediately records blocked event with `log_to_db(...)`.
- **Allowed CONNECT branch**:
  - Proxy opens upstream TCP (`connectRemoteServer`), returns `200 Connection Established`, then relays bidirectional bytes via `handle_https(...)` and `select(...)`.
- **Allowed HTTP branch**:
  - Proxy forwards normalized request upstream.
  - Reads first response chunk, infers status code, then chooses normal passthrough or interception.
- **Internal decision rationale**:
  - Explicit branch architecture keeps security decision and transport behavior tightly coupled and deterministic.
  - CONNECT path avoids TLS termination complexity while still enforcing pre-tunnel domain checks.
- **Transformation at this stage**:
  - Policy bit + protocol classification -> transport action and client-visible HTTP state.
- **Edge cases**:
  - DNS resolution failures upstream return error responses that may appear as policy allows but connectivity denies.
  - CONNECT establishes tunnel only after one-time host check; subsequent in-tunnel destinations are opaque by design.
  - Upstream half-close behavior in select loop can terminate sessions earlier than some clients expect.

### Stage 6: Optional Interception Path (`proxy/main.c`, `proxy/vault_helper.c`, `api/routers/vault.py`, `api/encryptor/main.cpp`)

- On HTTP responses, proxy inspects headers (`Content-Type`, `Content-Disposition`) to detect candidate downloadable payloads.
- If interception criteria pass, `intercept_and_vault(...)` in `proxy/vault_helper.c` streams content to encryptor subprocess pipeline, writes encrypted artifact to `/vault`, and logs vault metadata (`auto_intercept` marker semantics).
- Proxy then returns an interception confirmation HTML page to client rather than original payload.
- **Internal decision rationale**:
  - Interception sits in proxy because only proxy sees streaming response before browser writes file.
  - Using subprocess keeps crypto primitive isolated and language-agnostic.
- **Transformation at this stage**:
  - Upstream payload stream -> encrypted vault artifact + metadata row + user-facing interception acknowledgment.
- **Edge cases**:
  - Header-based heuristic can miss malicious payloads with uncommon MIME labeling.
  - False positives can intercept benign downloads unexpectedly.
  - If intercept pipeline fails after partial intake, client may get inconsistent behavior (no original file, failed vault entry).
  - Filename extraction from headers/path may be absent or malformed, generating generic names.

### Stage 7: Logging and Persistent Event Contract (`proxy/main.c`, `schema.sql`, `api/models.py`, `api/database.py`)

- Every decision path attempts event insertion through `log_to_db(...)` into `traffic_logs`.
- Logged dimensions include domain, method, path, status, request/response size, blocked flag, and client IP.
- API reads same database using SQLAlchemy sessions configured in `api/database.py`.
- **Internal decision rationale**:
  - Shared persistence is the contract between enforcement plane and analytics plane.
  - Logging in-request path ensures high fidelity but trades throughput for immediate durability.
- **Transformation at this stage**:
  - Ephemeral runtime execution facts -> durable telemetry rows.
- **Edge cases**:
  - `log_to_db(...)` currently uses string interpolation rather than fully bound parameters; malformed content can produce SQL errors.
  - SQLite write contention under bursts can delay writes despite mutex + busy timeout.
  - Schema mismatch across services can cause partial failure where proxy runs but analytics degrade.

### Stage 8: API Materialization and Broadcast (`api/websockets_manager.py`, `api/routers/traffic.py`)

- Background task `poll_database_for_updates()` tracks `last_seen_id` and queries incremental new rows.
- New rows are transformed to websocket JSON events (`type: new_log`), while aggregate counts are transformed into `update_stats`.
- REST endpoints in `api/routers/traffic.py` provide on-demand snapshots:
  - `/logs` for recent rows.
  - `/stats` for aggregate counters, bandwidth sums, top domains, threat distribution, and system stats.
  - `/chart` for 24-hour hourly bucket transformation.
- **Internal decision rationale**:
  - Polling architecture avoids additional infra dependency and keeps event model understandable.
  - Hybrid push + pull supports both initial state and low-latency incremental updates.
- **Transformation at this stage**:
  - SQL rows -> API schemas -> websocket/REST payload contracts.
- **Edge cases**:
  - Poll loop can lag under heavy insert rates and large query windows.
  - Sequential broadcast to many websocket clients can cause slow-client drag.
  - Stats and log events can arrive with short temporal skew, causing temporary UI mismatch.

### Stage 9: Frontend State Reconciliation (`frontend/src/components/Dashboard.jsx`, `frontend/src/utils/api.js`)

- Dashboard bootstraps with parallel REST fetches (`/stats`, `/logs`, `/chart`) through `authFetch`.
- WebSocket (`/api/traffic/live`) appends `new_log` events and applies `update_stats`; chart refresh is intentionally delayed to absorb backend update timing.
- UI computes derivatives (e.g., active worker percentage from `system_stats.active_workers`) and renders cards, chart, and table.
- **Internal decision rationale**:
  - Start with baseline snapshot, then apply deltas for responsiveness.
  - Keep state local in component for simpler feature iteration.
- **Transformation at this stage**:
  - API payloads -> normalized React state -> visual operator signals.
- **Edge cases**:
  - Reconnect loops may duplicate perceived state transitions if stale messages arrive during reconnect.
  - Inconsistent timestamp timezone handling can slightly distort perceived ordering.
  - Missing fields from backend defaults can render as zeros and mask upstream contract breaks.

### Stage 10: Control Side-Flows Affecting Main Trace

- **Threat update flow** (`frontend/src/components/Threats.jsx` -> `api/routers/threats.py` -> `api/threat_updater.py`) modifies future rule decisions seen in Stage 4.
- **Vault share/personal flows** (`frontend/src/components/Vault.jsx` -> `api/routers/vault.py` -> `api/encryptor/main.cpp`) produce artifact lifecycle data that intersects with interception behavior in Stage 6.
- **Auth flow** (`frontend/src/components/Login.jsx`, `api/routers/auth.py`, `api/auth_utils.py`) controls which operators can invoke control endpoints.
- These are side-flows because they do not process each request directly but alter policy, access, and artifact behavior that shape future request outcomes.

---

## DESIGN DECISIONS

## Why Proxy-Based Approach?

- A proxy is chosen because it creates one deterministic choke point where request intent is still visible before payload leaves local trust boundary. This is required for immediate allow/deny decisions in `proxy/main.c` without modifying endpoints.
- The approach allows enforcement and telemetry to be co-located in one execution path (`worker_thread` + `log_to_db`), which reduces ambiguity about what was decided versus what was observed.
- Proxy-based architecture also enables optional interception before browser persistence, which cannot be implemented cleanly in API-only analytics designs.
- The decision reflects an internal priority: **control at ingress over distributed control at endpoints**, because endpoint agents create rollout and trust-management overhead.

**File mapping**

- Decision execution: `proxy/main.c`
- Runtime wiring: `docker-compose.yml`
- Policy data source: `api/threat_updater.py`, `api/routers/threats.py`
- Storage contract: `schema.sql`, `api/models.py`
- Operator visibility: `api/routers/traffic.py`, `api/websockets_manager.py`, `frontend/src/components/Dashboard.jsx`

**Alternatives considered and rejected**

- **Endpoint agents on every client**
  - Rejected for higher deployment, update, and trust-surface complexity.
  - Would fragment policy logic across machines and reduce central observability.
- **DNS-only sinkhole**
  - Rejected because it lacks full HTTP metadata context (`method`, `path`, status behavior) captured in `traffic_logs`.
  - Harder to support payload interception semantics.
- **API-only post-hoc analysis**
  - Rejected because analysis without inline enforcement cannot stop risky requests in real time.

## Why This Parsing Method?

- Structured parser (`proxy/proxy_parse.c`) is used because enforcement decisions depend on reliable extraction of host and path fields. Raw substring inspection is too brittle under header/order variations.
- Parser-to-unparser workflow gives a controlled place to normalize forwarding semantics (`Connection: close`, Host header repair), which reduces transport ambiguity and simplifies worker lifecycle.
- This method is an internal compromise between two extremes: fully transparent byte relay (fast, low control) and full RFC-exhaustive parsing frameworks (high control, high complexity).
- The decision also supports traceability: once request fields are structured, logs and analytics become semantically stable.

**File mapping**

- Parser logic: `proxy/proxy_parse.c`, `proxy/proxy_parse.h`
- Parser integration: `proxy/main.c`
- Downstream dependence on parsed outputs: `proxy/main.c` (rule check, response logging), `api/routers/traffic.py` (field-level analytics)

**Alternatives rejected**

- **Raw passthrough + minimal substring checks**
  - Rejected due to fragile host extraction and unsafe header manipulation.
  - Increases risk of malformed forwarding and inconsistent behavior under edge clients.
- **Large external parser framework**
  - Rejected to preserve low dependency footprint and educational transparency.
  - Added complexity would slow iteration relative to project maturity stage.
- **Regex-driven ad hoc parser**
  - Rejected as a maintenance trap; difficult to reason about under malformed inputs and corner cases.

## Why This Rule Structure?

- Rules are stored in shared SQLite because this gives one durable, queryable policy source consumed by both proxy and API without network hops.
- The structure combines automated external ingestion (`api/threat_updater.py`) with manual operator edits (`api/routers/threats.py:/add`), which is essential for balancing scale and emergency response.
- Proxy executes rules synchronously at request time (`is_domain_blocked`) to guarantee deterministic enforcement.
- The design intentionally keeps rule evaluation simple (domain match + active status) to maintain predictability in traffic path; sophistication is pushed to feed preparation and policy management plane.

**File mapping**

- Runtime lookup: `proxy/main.c:is_domain_blocked`
- Feed ingestion: `api/threat_updater.py`
- Rule API controls: `api/routers/threats.py`
- Schema/model contracts: `schema.sql`, `api/models.py`
- UI control and visibility: `frontend/src/components/Threats.jsx`

**Alternatives rejected**

- **Static file-only rules**
  - Rejected because policy freshness and source attribution are weak.
  - Does not naturally expose operational stats to UI/control plane.
- **Remote API rule decision per request**
  - Rejected because per-request network dependency harms latency and resilience.
  - Failure mode becomes "API outage disables policy checks."
- **In-memory proxy-only rule map**
  - Rejected due to lack of durability and weak cross-service observability.

## Cross-Cutting Internal Decisions

### Decision: Hybrid Real-Time Model (REST bootstrap + WebSocket deltas)

- Chosen to avoid cold-start state gaps while still giving low-latency updates.
- File mapping: `api/routers/traffic.py`, `api/websockets_manager.py`, `frontend/src/components/Dashboard.jsx`.
- Edge case accepted: short inconsistency windows between pushed logs and pulled aggregates.

### Decision: Mixed ORM + Raw SQL

- Chosen for development speed where some routes required quick operational queries while core entities use ORM.
- File mapping: raw SQL in `api/routers/threats.py`, ORM in `api/routers/traffic.py` and `api/models.py`.
- Risk acknowledged: schema drift and naming mismatch can create subtle runtime faults.

### Decision: Native Crypto via Subprocess Boundary

- Chosen to keep cryptographic primitives in C++ (`api/encryptor/main.cpp`) and orchestration in Python (`api/routers/vault.py`).
- Benefit: strong primitive control and reusable CLI-like interface.
- Cost: process spawn overhead and stricter contract handling requirements.

### Decision: Local Simplicity Over Distributed Scale

- Chosen deliberately in early architecture to keep deploy friction low (`docker-compose.yml`, SQLite shared volume).
- This allows rapid iteration and clear file-level ownership.
- Deferred concerns include distributed locking, horizontal scale, and centralized broker/event infrastructure.

---

# PART 3: LOW-LEVEL IMPLEMENTATION (3X DEEPER)

## 1) REQUEST HANDLING

### 1.1 Exact Interception Boundary and Admission Control (`proxy/main.c`)

- The real interception boundary is the first successful `accept(...)` call in `proxy/main.c:main()`. At this point, the system has committed kernel resources to a client session and must decide whether to absorb, defer, or drop work.
- The system does **not** process accepted sockets inline. Instead it inserts socket descriptors into a bounded ring queue through `enqueue(...)`, protected by `queue_mutex` and signaled via `queue_cond`.
- Internal decision reason: this decouples transport admission latency from downstream processing latency, so short spikes do not freeze listener progress.
- The queue capacity (`MAX_CONNECTIONS`) is a deliberate backpressure valve. If queue is full, the proxy closes the new socket immediately. This is an overload-protection choice that favors process survivability over universal acceptance.
- Edge case reasoning: under sustained overload, users observe connection failures earlier, but the process remains alive and deterministic rather than collapsing under unbounded thread or memory growth.

### 1.2 Multi-Stage Concurrency Model and Why It Exists (`proxy/main.c`)

- NetShield uses two orthogonal controls:
  - queue depth controls *pending* work,
  - semaphore (`worker_sem`) controls *active* work.
- Workers call `dequeue()` first and `sem_wait(&worker_sem)` second, producing a staged model where scheduling and execution pressure are managed separately.
- Internal decision reason: queue alone cannot protect expensive branches like DB writes and interception subprocess streaming. Semaphore alone cannot smooth bursts during worker wake/sleep transitions.
- This architecture also enables lightweight telemetry of active load (`sem_getvalue` -> `system_stats.active_workers`) every 10 processed calls.
- Edge case:
  - `NUM_THREADS` is 20 but semaphore limit is 50. This mismatch means the effective concurrency ceiling is thread-count bound first, then semaphore bound second. That is acceptable now, but it reveals that the semaphore is currently more of a future guardrail than an active limiter.

### 1.3 Socket Lifecycle and Timeouts (`proxy/main.c`)

- Before request parsing, worker sets both receive and send timeouts with `set_socket_timeout(...)` on client socket, and later on upstream socket when created.
- Internal decision reason: avoid dead worker slots due to half-open clients or slow upstream peers.
- Request handling lifecycle at socket level:
  - client socket read first chunk,
  - determine branch,
  - optional upstream socket connect,
  - response relay,
  - log,
  - close client and release semaphore.
- Edge cases:
  - Timeout-driven session termination can look like random transport failure to clients.
  - A valid but very slow long-lived interaction might be truncated by timeout policy.
  - If upstream stalls after partial response, response-size accounting can undercount final intended payload.

### 1.4 Protocol Branching: CONNECT vs Parsed HTTP (`proxy/main.c`)

- Branch decision is prefix test on first received bytes.
- **CONNECT path**:
  - parse host/port with `sscanf`,
  - check policy (`is_domain_blocked`),
  - block with 403 or establish tunnel (`handle_https`).
- **HTTP path**:
  - parse through `ParsedRequest_parse(...)`,
  - normalize headers,
  - check policy,
  - reconstruct request (`ParsedRequest_unparse`) and forward.
- Internal decision reason: CONNECT has distinct semantics (tunnel establishment) and should not share the same parse-and-rewrite pipeline as explicit HTTP request lines.
- Edge case:
  - CONNECT parsing uses string heuristics and can mis-handle unusual authority formats.
  - HTTPS traffic beyond CONNECT handshake is opaque by design; only initial host authority is policy-visible.

### 1.5 End-to-End Request Lifecycle with Failure Paths

- **Step A:** `accept` returns fd.
  - failure mode: accept errors are skipped and loop continues.
- **Step B:** `enqueue`.
  - failure mode: full queue -> immediate close.
- **Step C:** worker dequeue + semaphore claim.
  - failure mode: blocked wait until slot available.
- **Step D:** first `recv`.
  - failure mode: <=0 -> cleanup and close.
- **Step E:** classify and parse/extract host.
  - failure mode: parser error or malformed CONNECT host -> request not fully processed.
- **Step F:** rule engine check.
  - failure mode: DB unavailable tends toward allow-path behavior in current implementation.
- **Step G:** execute allow/block action.
  - failure mode: upstream connect failure -> synthetic gateway error.
- **Step H:** log to DB.
  - failure mode: SQL error logged to stderr; request still already executed.
- **Step I:** close sockets, post semaphore, optional active-workers stat write.

### 1.6 Internal Decisions Most Contributors Miss

- Logging is in-line with request execution, not deferred. This is consistency-favoring but throughput-costly.
- Policy check is local SQLite call, not API RPC. This is latency-favoring but schema-coupling heavy.
- `Connection: close` normalization in HTTP path intentionally avoids complex keep-alive management in proxy workers.
- Confirmation HTML on interception prioritizes user clarity over transparent passthrough semantics.

---

## 2) PARSING LOGIC

### 2.1 Parsing Pipeline Internals (`proxy/proxy_parse.c`, `proxy/proxy_parse.h`)

- `ParsedRequest_create()` initializes request object and default header array (`DEFAULT_NHDRS`).
- `ParsedRequest_parse(...)` enforces input bounds (`MIN_REQ_LEN`, `MAX_REQ_LEN`) and copies input into mutable `tmp_buf`.
- Request validation order is important:
  1. verify `\r\n\r\n` terminator exists,
  2. isolate request line up to first `\r\n`,
  3. tokenize method/URI/version,
  4. split URI into protocol/host/path/port,
  5. parse headers line-by-line.
- Internal decision reason: fail early before allocating deeper structures if structural invariants are broken.

### 2.2 Header Storage Model and Implications

- Headers are stored in dynamically resized array of `ParsedHeader`, not linked list in runtime code despite older comments.
- `ParsedHeader_set(...)` removes duplicates first (`ParsedHeader_remove`) then appends new key/value, reallocating when capacity is reached.
- Complexity:
  - header lookup is linear `O(H)` by key (`ParsedHeader_get`),
  - insertion can trigger amortized `O(1)` append with occasional `O(H)` resize copy.
- Internal decision reason: array structure is cache-friendly and simple for moderate header counts, avoiding pointer-heavy linked-list churn.

### 2.3 Canonicalization and Reconstruction

- After parse, `ParsedRequest_unparse(...)` rebuilds request-line + headers into outbound buffer.
- The proxy then forces deterministic header shape (`Connection: close`, Host backfill).
- Internal decision reason: reconstructing output from structured fields reduces accidental forwarding of malformed line endings and inconsistent header casing/order artifacts.

### 2.4 Parsing Edge Cases Deep Dive

- **Partial packet (most critical)**
  - Parser expects header terminator in first read chunk.
  - If first `recv` ends mid-header, parse fails and request flow degrades.
  - This is a known limitation of single-shot initial read strategy.
- **Method restriction**
  - Parser explicitly accepts only GET in current implementation.
  - POST/PUT/PATCH valid proxy traffic may fail parse and never reach policy/logging fidelity intended for general HTTP.
- **Absolute URI dependency**
  - Parser path assumes absolute-form URI (`http://...`).
  - Origin-form request lines common in some proxy/client setups can fail parse.
- **Header parse assumptions**
  - `ParsedHeader_parse` expects colon and `\r\n`; malformed or folded headers can break parsing.
- **Port parsing**
  - `strtol` validation is basic and does not enforce complete numeric token sanitization beyond conversion error path.

### 2.5 Internal Tradeoff Decision

- NetShield chooses a strict parser with narrow accepted grammar because predictable behavior is prioritized over universal protocol compatibility at this project phase.
- Reasoning: for enforcement tooling, deterministic parse outcomes are safer than permissive parsing that might misclassify host/path.
- Cost accepted: narrower client compatibility and possible false-negative coverage of some legitimate request shapes.

---

## 3) RULE ENGINE (MOST IMPORTANT, DEEPEST)

### 3.1 Rule Definition Surfaces and Contract Sources

- Runtime enforcement reads from `threats` table through `proxy/main.c:is_domain_blocked(...)`.
- Rule population surfaces:
  - automated streaming feeds in `api/threat_updater.py`,
  - manual injections in `api/routers/threats.py:/add`,
  - status and introspection endpoints in `api/routers/threats.py`.
- Contract risk: `schema.sql` currently defines `threat_category/date_added` while updater/routes/proxy use `category/added_timestamp/is_active`. This mismatch is not cosmetic; it can disable or distort rule behavior depending on actual DB initialization history.

### 3.2 Matching Runtime Algorithm (Exact)

- Input: `domain` string from request context.
- Normalize: if `domain` starts with `www.`, produce `target = domain + 4`, else keep as-is.
- Query:
  - `SELECT id FROM threats WHERE (domain = ? OR domain = ?) AND is_active = 1 LIMIT 1;`
- Bind: normalized target and original domain.
- Execute single `sqlite3_step`.
- Output:
  - row -> blocked true,
  - no row or prepare failure -> blocked false.
- Internal decision reason: exact-match SQL check gives deterministic and explainable policy behavior with minimal branch complexity.

### 3.3 Rule Engine Data Structures and Why They Matter

- **Proxy-side in-memory structure:** none for rule corpus. Only transient strings and sqlite statement handles.
- **Persistent structure:** SQLite B-tree-backed table/index (`threats`, `idx_threats_domain` in `schema.sql`).
- **Updater structure:** feed config dictionary (`FEEDS`) + batched tuple list (`batch`) of candidate entries.
- **Control-plane structure:** in-memory `sync_state` dict for single-process synchronization status.
- Internal decision reason: avoiding in-memory corpus duplication reduces stale-cache risk and removes explicit invalidation protocol complexity.

### 3.4 Complexity Analysis (Runtime + Update + Operational)

- Let:
  - `N` = number of threat rows,
  - `R` = requests/sec,
  - `L` = lines in feed input,
  - `B` = inserted domains.
- **Per-request rule lookup**
  - expected `O(log N)` B-tree lookup,
  - plus constant overhead for prepare/bind/step/finalize.
- **Throughput implication**
  - total rule-check work scales as `O(R log N)`.
  - prepare-per-request adds constant overhead that could be reduced by statement reuse, but code currently chooses simplicity.
- **Update path**
  - feed parse `O(L)`,
  - batch insert roughly `O(B log N)` (index maintenance included),
  - duplicate suppression via `INSERT OR IGNORE` adds write-attempt cost even for existing domains.
- **Memory**
  - proxy runtime incremental memory near `O(1)` per request for rule logic,
  - updater batch memory `O(k)` where `k` up to chunk size (5000).

### 3.5 Why This Approach Was Chosen Over In-Memory Structures

- Immediate consistency between API updates and proxy decisions without explicit pub/sub invalidation.
- Lower implementation complexity in a multi-language codebase.
- Operational introspection remains SQL-native, which helps debugging and dashboard coupling.
- Internal decision logic: team chose *consistency + simplicity + inspectability* over microsecond-level lookup optimization.

### 3.6 Alternatives Rejected and Internal Rationale

- **Hash map in proxy loaded at startup**
  - pro: average `O(1)` lookup.
  - con: stale unless reload protocol exists; hard to synchronize with API updates in real time.
- **Trie/suffix tree for wildcard domain matching**
  - pro: efficient subdomain pattern matching.
  - con: significantly more complexity for updates/deletes and cross-language representation.
- **Bloom filter pre-check**
  - pro: reduces DB lookups for obvious misses.
  - con: false positives still require DB confirmation; introduces probabilistic behavior and maintenance complexity.
- **Remote rule microservice**
  - pro: centralized policy logic.
  - con: network dependency in hot path; new outage class where policy checks fail due to service reachability.

### 3.7 Edge Cases and Security Posture Implications

- **Schema drift fail-open tendency**
  - if query prepare fails, function returns not blocked.
  - security implication: schema mistakes can silently weaken enforcement.
- **Canonicalization gaps**
  - only strips `www.`; does not robustly handle punycode/unicode normalization, trailing dots, mixed-case edge variants beyond lowercase assumptions.
- **Exact-match boundary**
  - `a.bad.com` and `bad.com` are independent unless both listed. This can under-block families when only parent domain is present.
- **Concurrent update/read contention**
  - large batch updates can increase SQLite lock pressure and lookup latency spikes.
- **Control-plane lock scope**
  - `sync_state` prevents concurrent refresh in one API process only. Multi-process deployments can still launch overlapping updates.

### 3.8 Internal Decisions for Next Hardening (Documented)

- Add canonicalization function shared across updater and proxy for domain normalization parity.
- Move schema governance to explicit migrations so proxy query contracts cannot silently diverge.
- Consider prepared-statement reuse in worker loop to reduce per-request SQL prep overhead.
- Optionally add subdomain-aware matching strategy with explicit complexity budget and false-positive policy.

---

## 4) RESPONSE HANDLING

### 4.1 Decision Propagation from Rule Bit to Wire Behavior (`proxy/main.c`)

- The blocked/allowed decision is not abstract; it immediately selects concrete response branch:
  - blocked -> send literal HTTP denial line and close lifecycle.
  - allowed CONNECT -> send tunnel establishment line and relay bytes.
  - allowed HTTP -> forward request, read upstream response, optionally transform into interception confirmation.
- Internal decision reason: coupling decision and transport action in one function reduces hidden state transitions and makes behavior auditable.

### 4.2 Allow Path Internals

- **CONNECT allow**
  - proxy sends `HTTP/1.1 200 Connection Established`,
  - enters `handle_https` select loop,
  - forwards bytes both ways until timeout/EOF/error.
- **HTTP allow passthrough**
  - sends reconstructed request to upstream,
  - reads first response chunk for status/header inspection,
  - forwards first and remaining chunks unless interception activated.
- Edge case: response-size accounting begins after first forward branch and can miss exact total semantics when early exits occur.

### 4.3 Block Path Internals

- On blocked host, proxy sends `HTTP/1.1 403 Forbidden` and logs blocked event with status 403.
- Internal decision reason: explicit HTTP denial improves client-side interpretability compared to silent drop.
- Edge case: because denial is generated locally, client cannot distinguish rule block from some classes of policy-based synthetic responses without additional response metadata.

### 4.4 Modify Path (Interception) Mechanics

- Interception decision occurs after first upstream response chunk parse:
  - inspect headers for content-disposition attachment or selected mime types.
- If interception true:
  - derive filename from header/path heuristics,
  - stream body + remaining bytes through `intercept_and_vault` pipeline (`proxy/vault_helper.c`),
  - send custom confirmation HTML to client instead of original file payload.
- Internal decision reason: response replacement provides explicit UX feedback and confirms secure-isolation behavior.
- Edge cases:
  - false positives alter expected user download flow.
  - false negatives let suspicious payload pass unchanged.
  - interception success UX currently may outstate backend guarantees if vault insert/encryption partially fails.

### 4.5 Cross-Layer Propagation of Response Outcome

- Response branch writes event to `traffic_logs` with status and blocked/intercept marker.
- API polling layer (`api/websockets_manager.py`) transforms rows into websocket events.
- UI (`frontend/src/components/Dashboard.jsx`) reflects these outcomes in live stream and aggregate cards.
- Internal decision reason: every wire response should become an auditable operational fact, not just ephemeral network behavior.

### 4.6 Response-Handling Failure Paths

- Upstream connect failure yields synthetic 500/502 responses depending branch.
- Malformed upstream status line can keep default status assumptions.
- Tunnel half-close or timeout can terminate active session abruptly.
- SQL logging failure after response send causes observability gap: client saw decision, but analytics may miss event.

### 4.7 Why This Strategy Was Chosen

- It balances three priorities:
  - deterministic network behavior,
  - operator visibility,
  - implementation maintainability in a C-centric hot path.
- Immediate deny, controlled allow, and explicit modify branches form a minimal but comprehensible policy execution model suited to current architecture maturity.

---

# PART 4: COMPLETE PROJECT TIMELINE

This section reconstructs NetShield from Day 1 as an engineering story, based on observable file evolution across `Proxy server/`, `proxy/`, `api/`, `frontend/`, and `encrypty/`. Because repository history currently exposes only a single visible commit snapshot, the timeline below is derived from architectural layering, code style transitions, duplicated-but-divergent modules, and migration artifacts.

## Phase 1: Basic Proxy (Day 1 to early prototype)

The project most likely starts as a pure network exercise: open a socket, accept connections, forward requests, and prove the proxy loop works under multiple clients. The strongest evidence is `Proxy server/proxyserver.c`, which carries classic first-generation proxy patterns: explicit `accept` loop, per-client threads (`pthread_create`), semaphore-based concurrency guard, and early HTTP error response helpers (`sendErrorMessage`).

At this stage, the core implementation problem is not security policy. The immediate pain point is just making traffic flow reliably between client and upstream server while avoiding process crashes during bursts. That explains why `Proxy server/proxyserver.c` contains detailed socket setup (`setsockopt`, `bind`, `listen`, `accept`) and request forwarding in `handle_request(...)` long before the modern policy telemetry surface appears.

The first “win” in this phase is likely that GET traffic can be proxied successfully with a stable server loop. The first “breaks” are likely around socket lifetime and request completeness. You can see defensive workarounds in the old code: repeated `recv` until `\r\n\r\n` appears, forced `Connection: close`, and explicit HTTP version checks. These are all symptoms of debugging early hangs and malformed-forward issues.

A likely wrong approach tried early is over-trusting a single `recv` call. In practice, HTTP headers often arrive fragmented. The legacy loop around lines that keep reading until header terminator in `Proxy server/proxyserver.c` strongly suggests this bug was encountered, reproduced, and then patched manually.

Another wrong approach likely tried early is “thread per connection forever.” The same file shows high thread fan-out and semaphore controls (`MAX_CLIENTS`, `sem_t semaphore`) that imply the team hit pressure scenarios where unbounded or poorly managed concurrency created instability. The immediate fix was semaphore gating and simple bounds, not deep scheduler redesign.

### What was implemented in Phase 1

- Basic TCP proxy socket lifecycle in `Proxy server/proxyserver.c`.
- Client thread handling with semaphores and mutexes.
- Primitive request forwarding and response relay.
- Basic HTTP status error responses for visible failures.

### Why it was needed

- Prove the transport foundation.
- Validate that requests can be intercepted and forwarded through local gateway.
- Create base on which filtering/observability could later be built.

### What broke

- Partial reads and header fragmentation.
- Socket hangs due to keep-alive behavior.
- Concurrency pressure with many clients.
- Inconsistent behavior under malformed requests.

### What was refactored

- Added stronger request completeness checks.
- Forced connection-close semantics.
- Added thread/semaphore guardrails.
- Began modular parser integration.

---

## Phase 2: Add Parsing (from raw relay to structured request control)

Once plain relay worked, the team needed request structure for deterministic behavior. That transition is visible through parser modules in both old and current tracks: `Proxy server/proxy_parse.c`, `Proxy server/proxy_parse.h`, and later `proxy/proxy_parse.c`, `proxy/proxy_parse.h`.

The key internal realization in this phase is that raw bytes are not enough if you need reliable host extraction, header mutation, and policy decisions. String slicing breaks quickly on edge cases. So the parser architecture creates `ParsedRequest` and `ParsedHeader` structures, converts wire text into fields, then reconstructs output via unparse functions.

This phase likely introduces a series of parser bugs:

- malformed header line handling (missing colon),
- path normalization mistakes,
- method gating problems,
- memory lifecycle mistakes while replacing headers.

The files reveal one such important design compromise: parser strictness over compatibility. In `proxy/proxy_parse.c`, parse currently rejects non-GET methods. That is almost never a final product decision; it is typically an incremental stabilization strategy after trying to support too much too early. The team likely narrowed method support to regain deterministic behavior.

A likely wrong approach here was trying to be overly permissive with request forms before contract clarity existed. The existence of explicit constraints (`MIN_REQ_LEN`, `MAX_REQ_LEN`, method checks, version checks, and absolute URI expectations) suggests that permissive handling produced unpredictable forwarding bugs, and the team intentionally tightened grammar.

### What was implemented in Phase 2

- Structured request model (`ParsedRequest`, `ParsedHeader`).
- Parser + unparser workflow.
- Header set/get/remove utilities.
- Request normalization hooks before forwarding.

### Why it was needed

- Enable reliable host/path extraction.
- Support future rule matching.
- Prevent brittle raw-string forwarding logic.

### What broke

- Parse failures on unusual but valid request shapes.
- Header parse failures on malformed lines.
- Potential incompatibility with non-GET methods.
- Memory management sensitivity in dynamic header storage.

### What was refactored

- Added stricter parser invariants and bounded lengths.
- Added deterministic reconstruction pipeline.
- Added explicit header canonicalization in request path.

---

## Phase 3: Add Filtering (policy engine emergence)

After transport and parsing stabilized enough, the project likely shifts from “proxy utility” to “security gateway.” This is the phase where filtering appears, first conceptually as rule checks, then concretely as threat-table-driven enforcement.

In modern code (`proxy/main.c`), filtering is embodied in `is_domain_blocked(...)` and in-rule branches inside `worker_thread(...)`. The deeper shift is architectural: rule state is no longer in process memory only; it is in shared SQLite and also managed by API routes.

This is where the API layer starts becoming control plane. `api/threat_updater.py` introduces external intelligence feeds. `api/routers/threats.py` introduces manual additions, status, and refresh controls. Together, they establish dual-source policy evolution: automated ingestion + operator override.

The likely bug wave in this phase is schema and contract mismatch. Current evidence shows divergence between root `schema.sql` (e.g., `threat_category`, `date_added`) and active query expectations in proxy/API (`category`, `added_timestamp`, `is_active`). This type of drift almost always emerges during rapid feature iteration where migration discipline lags.

A likely wrong approach attempted here was assuming “create table if missing” behavior would be enough to preserve contracts across components. In practice, additive table creation does not reconcile renamed columns or changed semantics. The project appears to have learned this the hard way, as reflected by mixed SQL styles and overlapping schema assumptions.

### What was implemented in Phase 3

- Runtime rule check in proxy (`is_domain_blocked`).
- Threat feed ingestion pipeline (`api/threat_updater.py`).
- Threat management endpoints (`api/routers/threats.py`).
- Shared DB coupling between proxy and API for immediate enforcement.

### Why it was needed

- Move from passive relay to active policy enforcement.
- Keep blocklist fresh via external threat intelligence.
- Let operators inject urgent rules quickly.

### What broke

- Schema drift between SQL files and runtime models.
- Potential fail-open behavior when rule query contracts break.
- Domain normalization gaps (subdomain, punycode, trailing-dot variants).
- Lock/contention bursts during large feed syncs.

### What was refactored

- Added prepared statement lookup in proxy.
- Added batched feed ingestion (`commit_batch`) in updater.
- Added refresh/status/recent visibility endpoints.
- Added active-state semantics in threat records (at least in code path).

---

## Phase 4: Optimization and Hardening (concurrency, reliability, live operations)

With filtering in place, the next pressure point is performance and operator responsiveness. This phase corresponds to the transition from legacy `Proxy server/proxyserver.c` style to current `proxy/main.c` style.

The biggest structural refactor is moving from straightforward per-client threading toward queue + worker pool + semaphore layering. In `proxy/main.c`, the client queue (`client_queue`) decouples accept from execution. Worker threads (`NUM_THREADS`) reduce creation overhead. `worker_sem` adds active-load boundary control.

This phase also introduces live operational telemetry hooks. `system_stats.active_workers` gets updated periodically from proxy loop. That means performance optimization is no longer blind: load becomes visible to dashboard via API aggregation.

Another optimization path is in API observability: `api/websockets_manager.py` performs incremental polling with `last_seen_id` instead of brute-force full refresh. This is a deliberate middle path between heavy polling and full event-broker infrastructure.

Likely bugs faced here:

- race conditions around queue and log writes,
- DB busy/locking issues under concurrent writes,
- websocket update lag or inconsistent state windows,
- load-related behavior differences between local and composed runtime.

Likely debugging process:

1. reproduce under synthetic request bursts,
2. inspect lock contention and error logs,
3. add mutex around logging (`log_mutex`) and DB busy timeout,
4. add worker activity telemetry to observe saturation behavior,
5. tune queue and thread constants empirically.

A likely wrong approach tried in this phase was relying only on one concurrency mechanism (just threads, or just queue) before introducing both queue and semaphore controls. The current dual approach suggests earlier single-mechanism behavior proved insufficient under stress.

### What was implemented in Phase 4

- Worker-queue proxy execution model (`proxy/main.c`).
- Socket timeout hardening.
- DB lock hardening (`sqlite3_busy_timeout`, `log_mutex`).
- Active worker telemetry in `system_stats`.
- Incremental websocket broadcast model in `api/websockets_manager.py`.

### Why it was needed

- Avoid collapse under moderate/high concurrent traffic.
- Keep UI responsive with near-real-time updates.
- Improve operational diagnosis under load.

### What broke

- Write contention and SQL errors.
- occasional telemetry lag/skew.
- branch-specific timeouts in tunnel and passthrough paths.

### What was refactored

- Introduced explicit queue primitives and condition signaling.
- Added stronger timeout strategy.
- Added periodic load metrics.
- Established REST + websocket hybrid state model.

---

## Phase 5: Logging, Scaling Direction, and Platform Convergence

After enforcement and optimization, the project evolves into a platform shape: not only block/allow, but also persist, visualize, secure artifacts, and control via authenticated UI.

This is where major subsystems converge:

- persistence contracts in `schema.sql`, `api/models.py`, `proxy/main.c`,
- analytics routes in `api/routers/traffic.py`,
- live pipeline in `api/websockets_manager.py`,
- threat control in `api/routers/threats.py`,
- vault workflows in `api/routers/vault.py`,
- frontend operator flows in `frontend/src/components/*`.

The vault story itself shows evolution from experimental encryption (`encrypty/src/app/encryptDecrypt/Cryption.cpp`, simple byte-shift model) to production-grade cryptography in `api/encryptor/main.cpp` and `proxy/encryptor/main.cpp` (AES-GCM, PBKDF2, HMAC token signing/verification). This is a significant design maturation and likely came from discovering that “toy encryption demos” are not acceptable for real secure storage workflows.

Likely bugs and wrong turns in this phase:

- assuming simple encryption transformation was sufficient before authenticated encryption requirements were understood,
- subprocess contract drift (JSON output expectations, return code interpretation),
- file-lifecycle races (download, retrieve flag, cleanup windows),
- schema divergence between legacy and current vault column naming (`encrypted_filename` in root schema vs `encrypted_path` in runtime model paths).

Likely debugging process:

1. verify encryption/decryption correctness with controlled test files,
2. detect corruption/auth failures and move to AEAD semantics,
3. standardize encryptor CLI modes (`encrypt`, `decrypt`, `sign_token`, `verify_token`),
4. align API route behavior with binary outputs,
5. add explicit cleanup/background tasks in API startup routines.

### What was implemented in Phase 5

- End-to-end logging and analytics exposure.
- Dashboard live operations and charting.
- Threat lifecycle management with stats/recent/status.
- Vault upload/share/download/decrypt workflows.
- Native crypto integration and tokenized links.
- Auth-gated frontend control shell.

### Why it was needed

- Turn proxy into operational product, not just networking demo.
- Provide evidence trail and operator confidence loop.
- Securely handle sensitive payload lifecycle.

### What broke

- cross-language schema contracts drifted.
- subprocess and DB contracts required iterative tightening.
- scaling ceilings appeared around SQLite and sequential polling paths.

### What was refactored

- introduced stronger crypto primitives and token semantics.
- moved from ad hoc behavior to modular router-based API layout.
- integrated auth dependencies for sensitive endpoints.
- added background operational tasks for cleanup and live stream behavior.

---

## Phase 6: Current State and Near-Future Refactor Arc

The current system is the result of layered incremental learning, not a single greenfield blueprint. It now has clear strengths: deterministic ingress control, shared policy plane, live telemetry, and secure artifact flows. It also carries accumulated technical debt from speed-focused iteration.

The next refactor arc is visible directly from current friction points:

- formal migration governance to eliminate schema drift,
- parser capability expansion beyond current strict method/form assumptions,
- stronger rule canonicalization (IDN/punycode/subdomain policies),
- improved fail-safe posture on DB/query errors (explicit deny/fallback policy),
- optional event bus or write-queue architecture once throughput needs exceed SQLite comfort zone.

This final phase has not fully happened yet, but the code already points to it. The trajectory from `Proxy server/proxyserver.c` to `proxy/main.c`, from `encrypty` toy encryption to OpenSSL AEAD binaries, and from static relay to full API/UI control plane confirms a consistent pattern: start simple, hit real constraints, harden iteratively, and keep moving system boundaries toward operational clarity.

---

## Timeline Summary (Story in One Line per Phase)

- **Phase 1:** Build a working proxy loop and survive first concurrency failures (`Proxy server/proxyserver.c`).
- **Phase 2:** Introduce structured parsing after raw-byte forwarding proved brittle (`proxy_parse` modules).
- **Phase 3:** Add rule enforcement and intelligence-fed filtering (`proxy/main.c`, `api/threat_updater.py`, `api/routers/threats.py`).
- **Phase 4:** Re-architect for bounded concurrency and live telemetry under load (`proxy/main.c`, `api/websockets_manager.py`).
- **Phase 5:** Converge into a security platform with analytics, auth, and vault cryptography (`api/*`, `frontend/*`, `api/encryptor/main.cpp`).

---

## Part 4 Extended: Deeper Episode-by-Episode Reconstruction

The six-phase model above captures the structural arc, but the real development story is more granular. The following subsection expands each phase into likely engineering episodes, with attention to what was tried first, why it failed, and what internal decisions changed as a result.

## Phase 1A: “Make It Relay” Episode

The earliest work likely feels deceptively simple: build a proxy that receives bytes and forwards them to a remote host. In practice, this is where the first hidden complexity appears. The initial target is likely one browser, one tab, one URL, and one happy-path GET request. `Proxy server/proxyserver.c` reflects this beginning with direct request handling, explicit forwarding, and ad hoc buffer management.

The first success is probably seeing a browser load through proxy at all. The first failure immediately after that is likely non-deterministic behavior between repeated requests: one request works, the next hangs, and a third partially loads. This is the classic symptom of HTTP connection semantics being misunderstood in early proxy code.

The team likely tried to treat HTTP as line-based text that always arrives in one chunk. That approach breaks when headers are fragmented over TCP segments. The old code’s repeated `recv` until `\r\n\r\n` suggests this became an early debugging milestone. They likely printed raw buffer dumps, compared working and broken requests, then realized “request completeness” is not equivalent to “first read returned data.”

### Likely bug diary for this episode

- Browser hangs after first successful response because server keeps connection alive.
- Incomplete headers when request split over multiple packets.
- Socket close order causes intermittent broken pipes.
- Incorrect assumptions about request shape consistency across clients.

### Why this mattered for later phases

This episode forced a key mental shift: the proxy is a stream processor, not a line parser. That shift laid the groundwork for parser modularization and explicit lifecycle control later.

---

## Phase 1B: “Keep It Alive Under Concurrency” Episode

Once single-client relay works, multiple clients quickly expose resource instability. `Proxy server/proxyserver.c` shows threaded request handling and semaphores, strongly suggesting this phase happened early: “it works for one client, but melts under many.”

A common wrong approach here is scaling by only increasing thread count. That frequently worsens behavior because lock contention and scheduling overhead dominate. The code’s semaphore and mutex additions indicate the project moved from naive concurrency to bounded concurrency after observing stalls, memory growth, or latency spikes.

Another likely issue in this period is cache correctness. The old LRU cache in `Proxy server/proxyserver.c` stores full response payloads and keys by full request text, which is useful for speed experiments but fragile in production semantics. It probably produced confusing states where stale or mismatched responses were served under subtle request differences.

### Likely debugging process

1. Run many parallel browser requests.
2. Observe random crashes/timeouts.
3. Add per-request logging and semaphore value traces.
4. Add mutex protection around shared cache list.
5. Clamp concurrency with semaphore rather than unlimited threads.

### Refactor outcome

Concurrency moved from “best effort” to “explicitly bounded,” a decision that later evolves into the queue + worker architecture in `proxy/main.c`.

---

## Phase 2A: Parsing Becomes a First-Class Concern

After transport debugging, parsing shifts from helper utility to core infrastructure. The parser (`proxy/proxy_parse.c`) is no longer optional because filtering and deterministic forwarding depend on extracted fields like host, path, and method.

The wrong approach likely tried first is direct substring parsing inline inside request handler. That can work for one fixed browser and fails for format variance. The move to `ParsedRequest` and `ParsedHeader` indicates a deliberate attempt to isolate parse logic from proxy control flow.

During this transition, a second wrong approach was probably over-acceptance: attempting to accept too many forms too early and forwarding malformed requests downstream. The current strict checks (method restrictions, version format checks, required terminators, bounded lengths) suggest the team narrowed accepted grammar to get stable behavior first.

### Likely parser bugs

- path normalization bugs (double slash handling, missing path fallback).
- Host parsing mistakes when port is present.
- Header parse crashes when colon is missing.
- Memory errors during header remove/set cycles.

### Decision that changed trajectory

Treat parser failure as a legitimate branch, not an impossible case. That mindset reduces undefined behavior and improves overall stability at the cost of rejecting some valid but uncommon traffic.

---

## Phase 2B: Reconstruction and Canonical Forwarding

Parsing alone was not enough; the project also needed controlled reconstruction. `ParsedRequest_unparse(...)` is a strong hint that the team saw practical differences between “what client sent” and “what upstream should receive.”

A likely failure in this period was forwarding inconsistent connection headers and then getting mixed keep-alive behavior, half-closed sockets, and lingering reads. The explicit `Connection: close` normalization seen in both legacy and modern proxy paths looks like a direct response to that category of bugs.

This phase introduces a recurring NetShield pattern: prefer deterministic behavior over theoretical protocol completeness in early iterations. That same pattern appears later in filtering and vault flows.

---

## Phase 3A: Threat Filtering Prototype

Once host extraction worked, rule enforcement became possible. The earliest filtering likely started as hardcoded checks and then moved quickly into database-backed checks for persistence and operability.

In current architecture, filtering reads from SQLite in `proxy/main.c:is_domain_blocked(...)`, but this likely evolved through intermediate states where rule storage and lookup contracts were unstable. Evidence: root `schema.sql` and runtime code disagree on some threat columns, indicating multiple schema generations.

### Wrong approach likely tried

- Fast feature additions without strict migration plan.
- Assuming one schema definition would stay aligned across C, Python raw SQL, and ORM models automatically.

### Consequence

Filtering correctness became vulnerable to silent drift. This is one of the most important historical lessons in the project: policy logic is only as reliable as schema discipline.

---

## Phase 3B: External Feed Ingestion and Policy Operations

Adding feeds via `api/threat_updater.py` is likely motivated by stale manual blocklists. This introduces a new operational class of bugs: ingestion scale and synchronization behavior.

The updater’s streaming parse and chunked commits show the team likely hit memory or lock pressure when trying simpler full-load inserts. Chunking to 5000 entries appears to be an empirical compromise between transaction overhead and DB responsiveness.

`api/routers/threats.py` adds `/refresh`, `/status`, `/stats`, `/recent`, and `/add`, which indicates the team realized rule ingestion without operator visibility is untrustworthy. Operational transparency became part of filtering, not an optional dashboard add-on.

### Likely bugs in this episode

- duplicate entries and noisy updates.
- long-running refresh tasks with unclear operator feedback.
- sync overlap issues when refresh triggered twice.
- mismatch between “sync says done” and “proxy actually enforcing new entries.”

### Refactor response

- Introduced in-memory `sync_state` lock and status messaging.
- Added telemetry table (`threat_intel_stats`) for visibility.
- Kept route-based manual overrides for urgent intervention.

---

## Phase 4A: From Thread-Per-Request to Controlled Worker Architecture

This is one of the largest architectural jumps: the move from `Proxy server/proxyserver.c` execution style to `proxy/main.c` queue + worker model.

The likely trigger is not theoretical optimization; it is operational pain under load. Thread-per-request is easy to write and hard to keep predictable under sustained concurrency, especially when each request can branch into DB calls, remote connects, and optional interception pipelines.

The new model introduces:

- bounded queue admission,
- fixed worker pool,
- semaphore gating of active operations,
- shared logging lock,
- periodic utilization metric writes.

This is a mature systems step because it acknowledges that preventing overload collapse is as important as maximizing throughput.

### Likely debugging posture

- Reproduce under synthetic bursts.
- Observe where latency spikes (accept, queue, DB write, upstream connect, send loops).
- Add explicit instrumentation points.
- Tune limits and timeouts iteratively.

---

## Phase 4B: Observability Convergence (REST + WebSocket)

As backend complexity increased, the frontend needed both fast boot and live updates. The project likely first tried simple polling and found it laggy or expensive for “live dashboard” UX.

`api/websockets_manager.py` plus `api/routers/traffic.py` reflects the compromise:

- REST for deterministic snapshots,
- WebSocket for incremental deltas,
- chart recalculation by endpoint polling after updates.

The likely bug here is state skew: logs appear before aggregates update, or chart lags behind counters. The dashboard’s delayed chart refresh pattern suggests this was observed and mitigated pragmatically.

---

## Phase 5A: Vault Evolution from Experimental Crypto to Secure Pipeline

The repository’s encryption lineage is visible. `encrypty/src/app/encryptDecrypt/Cryption.cpp` appears to be early educational or experimental crypt logic (simple byte-shift style). Later, `api/encryptor/main.cpp` and `proxy/encryptor/main.cpp` implement AES-GCM, PBKDF2, and HMAC token tooling.

This indicates a major design correction: recognizing that reversible byte transforms are not cryptographic security. The team likely discovered this either through self-review, failed integrity expectations, or requirements expansion around secure sharing.

The modern vault path (`api/routers/vault.py`) then layers operational concerns:

- file temp staging,
- subprocess orchestration,
- metadata persistence,
- share-link token generation/verification,
- one-time retrieval semantics.

### Likely bugs in this episode

- decrypt failures due to mismatched salt/iv/key derivation expectations,
- subprocess stdout contract parse errors,
- one-time retrieval race windows,
- temp file cleanup misses.

### Refactor response

- standardized CLI modes in encryptor,
- added JSON status outputs,
- added background cleanup task in `api/main.py`,
- added stronger error responses in API routes.

---

## Phase 5B: Security Surface Hardening and Access Control

As control-plane features expanded, the need for auth became unavoidable. The project adds auth seed/migration and route dependencies (`api/main.py`, `api/auth_utils.py`, `api/routers/auth.py`) and frontend token gating (`frontend/src/App.jsx`, `frontend/src/utils/api.js`).

The wrong approach likely earlier was leaving control endpoints open during rapid development. This is common and often intentional at prototype stage. The refactor to protected routes marks transition from internal demo to operator-facing platform.

Rate limiting middleware appears in `api/main.py` as lightweight abuse control. This again reflects practical hardening: enough protection for single-instance operation without introducing distributed infrastructure complexity too early.

---

## Phase 6A: Integration Debt Becomes the Main Engineering Problem

At current maturity, the project’s hardest issues are no longer “how to write a proxy” or “how to encrypt a file.” The hardest issues are integration contracts across languages and components:

- C proxy SQL assumptions,
- Python ORM vs raw SQL assumptions,
- root schema vs runtime schema assumptions,
- subprocess stdout contracts between API and native binaries.

This is typical of successful iterative systems: early algorithmic problems are replaced by contract-governance problems.

The likely next bugs are subtle, not catastrophic:

- policy appears active but misses due to normalization mismatch,
- dashboard values look plausible but are partially stale,
- vault link behavior works in happy path but fails edge timing windows.

These bugs are harder because they do not always crash the system; they erode trust quietly.

---

## Phase 6B: Probable Future Refactor Sequence

If the project continues on current trajectory, the most likely next refactor order is:

1. **Schema governance first**  
   Introduce migration discipline and align all column contracts across C/Python layers.

2. **Parser broadening second**  
   Expand beyond strict GET-only assumptions while preserving deterministic safety.

3. **Rule canonicalization third**  
   Centralize domain normalization and subdomain policy semantics.

4. **Logging contract hardening fourth**  
   Parameterize SQL writes fully and add clearer failure telemetry.

5. **Scalability mechanisms fifth**  
   Move from polling/SQLite limits only when operational load proves necessity.

This order matters because scaling without contract integrity magnifies silent correctness bugs.

---

## Expanded Retrospective: What the Team Likely Learned

- Networking correctness is mostly edge-case handling, not socket API memorization.
- Parsing strictness can be a survival strategy during early stabilization.
- Security policy quality depends more on data contracts than on query cleverness.
- “It works locally” is not enough for operational confidence without live visibility.
- Crypto primitives are only one part; lifecycle orchestration and retrieval semantics matter equally.
- Most long-term bugs in multi-language systems come from boundary assumptions, not single-file logic errors.

---

# PART 5: ENGINEERING DECISIONS

This section lists the major engineering decisions that define NetShield’s current architecture. Each decision is described with its context, realistic alternatives, reasoning behind the chosen path, and trade-offs that remain active today.

## Decision 1: Build a native proxy core in C instead of implementing traffic-plane logic in Python

### Context

Traffic handling is the highest-frequency path in the system and requires low-level socket control, timeout behavior, and explicit branch-level transport handling (`proxy/main.c`).

### Options available

- Implement entire proxy in Python/FastAPI async stack.
- Use existing reverse-proxy platform (Nginx/Envoy) with plugins.
- Build custom C proxy core and keep policy/control plane elsewhere.

### Why chosen

The chosen architecture (`proxy/main.c`) keeps latency-sensitive request branching close to socket primitives while leaving slower orchestration tasks to Python. This fits the project’s educational + control goals: full visibility of request lifecycle and branch logic without heavy external proxy framework abstraction.

### Trade-offs

- **Pros**: deterministic control, low-level transparency, no plugin black box.
- **Cons**: more manual responsibility for protocol edge cases, memory safety, and transport correctness.

---

## Decision 2: Use queue + worker pool + semaphore instead of thread-per-request

### Context

Legacy style (`Proxy server/proxyserver.c`) reflects early per-client thread handling. Under burst traffic, that model is unstable and expensive.

### Options available

- Continue thread-per-request with higher thread caps.
- Full event-loop architecture (epoll/kqueue/libuv style).
- Bounded queue + fixed workers + semaphore gate (current in `proxy/main.c`).

### Why chosen

The current model in `proxy/main.c` is a practical middle ground: significantly safer than unbounded threading but simpler than full async reactor rewrites. It also lets the team add load telemetry (`system_stats.active_workers`) with clear semantics.

### Trade-offs

- **Pros**: bounded resource behavior, predictable overload handling.
- **Cons**: queue drops under saturation, static limits require tuning, no automatic scaling.

---

## Decision 3: Keep parsing explicit and strict with custom parser modules

### Context

Filtering and forwarding need reliable host/path extraction. Raw string forwarding is fragile.

### Options available

- Substring/regex extraction inline in proxy handler.
- External production HTTP parsing library.
- Custom parser (`proxy/proxy_parse.c`, `proxy/proxy_parse.h`) with constrained grammar.

### Why chosen

Custom parser gives full control over accepted shapes and normalization. In current form it prioritizes deterministic behavior and safe rejection over broad protocol coverage.

### Trade-offs

- **Pros**: auditable behavior, low dependency overhead.
- **Cons**: method/protocol compatibility limits, parser maintenance burden, potential false rejections.

---

## Decision 4: Evaluate rules locally in proxy against SQLite rather than calling API per request

### Context

Policy check is in hot path (`is_domain_blocked(...)` in `proxy/main.c`).

### Options available

- API RPC check on every request.
- In-memory proxy cache only.
- Local DB check using shared SQLite (chosen).

### Why chosen

Local SQL check removes per-request network dependency and gives stable latency profile in single-host deployment.

### Trade-offs

- **Pros**: no control-plane hop in hot path, immediate consistency with shared DB updates.
- **Cons**: strong schema coupling; DB/query mismatches can silently degrade filtering.

---

## Decision 5: Use shared SQLite file across proxy and API

### Context

Need cross-language shared state with minimal deployment complexity (`docker-compose.yml`, `api/database.py`, `proxy/main.c`).

### Options available

- External DBMS from day one (Postgres/MySQL).
- Message bus + independent stores.
- Shared SQLite file on mounted volume (chosen).

### Why chosen

SQLite keeps local setup simple and provides transparent inspectability during rapid iteration.

### Trade-offs

- **Pros**: operational simplicity, fast local bootstrap.
- **Cons**: write concurrency ceilings, lock sensitivity, migration discipline is critical.

---

## Decision 6: Mix ORM and raw SQL in API layer

### Context

Some routes evolved quickly and needed direct SQL flexibility (`api/routers/threats.py`), while other paths use ORM models (`api/models.py`, `api/routers/traffic.py`).

### Options available

- Pure ORM everywhere.
- Raw SQL everywhere.
- Mixed mode (chosen).

### Why chosen

Mixed mode reduces delivery friction during feature growth while still benefiting from model definitions in stable paths.

### Trade-offs

- **Pros**: implementation velocity.
- **Cons**: contract drift risk, duplicated schema assumptions, higher cognitive load.

---

## Decision 7: Threat intelligence ingestion via streaming + chunked inserts

### Context

External feeds can be very large (`api/threat_updater.py`).

### Options available

- Download full file then parse in memory.
- Parse stream line-by-line and commit in batches (chosen).
- Offload to external ETL pipeline.

### Why chosen

Streaming parse with batch commits reduces memory pressure and keeps SQLite responsive during ingestion.

### Trade-offs

- **Pros**: memory efficiency, practical robustness on large feeds.
- **Cons**: update duration still significant, lock pressure during large batches.

---

## Decision 8: Real-time model = REST snapshot + WebSocket deltas

### Context

Dashboard needs both initial consistency and live updates (`api/routers/traffic.py`, `api/websockets_manager.py`, `frontend/src/components/Dashboard.jsx`).

### Options available

- Poll-only frontend.
- WebSocket-only state.
- Hybrid snapshot + delta (chosen).

### Why chosen

Hybrid avoids cold-start ambiguity and still provides low-latency updates.

### Trade-offs

- **Pros**: stable initial load, responsive live UX.
- **Cons**: temporary state skew windows between push and pull updates.

---

## Decision 9: Integrate vault encryption through subprocess bridge to native binary

### Context

Vault needs cryptographic operations with strong primitives and predictable behavior (`api/routers/vault.py`, `api/encryptor/main.cpp`).

### Options available

- Pure Python crypto implementation.
- In-process C extension bindings.
- Subprocess orchestration to native binary (chosen).

### Why chosen

Subprocess mode isolates crypto engine, keeps API layer simpler, and allows CLI-like deterministic contracts (`encrypt`, `decrypt`, `sign_token`, `verify_token`).

### Trade-offs

- **Pros**: strong primitive control, separation of concerns.
- **Cons**: process spawn overhead, contract fragility if stdout/exit semantics drift.

---

## Decision 10: Add interception workflow in proxy response path

### Context

Need ability to capture suspicious downloadable payloads in transit (`proxy/main.c`, `proxy/vault_helper.c`).

### Options available

- No interception; only allow/block by domain.
- Full content inspection/sandbox pipeline.
- Header-heuristic interception to vault (chosen).

### Why chosen

Heuristic interception gives practical secure-isolation behavior without requiring full DPI stack complexity.

### Trade-offs

- **Pros**: operationally useful containment path.
- **Cons**: false positives/negatives, heuristic drift, potential UX/backend truth gaps.

---

## Decision 11: Introduce auth gating and route-level protection

### Context

As control surfaces expanded, unauthenticated mutation endpoints became high risk (`api/auth_utils.py`, `api/routers/auth.py`, dependencies in routes, `frontend/src/App.jsx`).

### Options available

- Leave API open in trusted environment.
- Global middleware gate for all endpoints.
- Route-level dependencies for protected paths (chosen).

### Why chosen

Route-level protection allows selective hardening with explicit intent while preserving flexibility for public/health endpoints.

### Trade-offs

- **Pros**: clear security intent per route.
- **Cons**: omission risk if a sensitive route is added without dependency.

---

## Decision 12: Keep scaling architecture local-first and defer heavy infra

### Context

System currently targets tight local/developer deployment loops (`docker-compose.yml`).

### Options available

- Early migration to distributed event bus + external DB.
- Keep local-first architecture and harden contracts first (chosen).

### Why chosen

The team prioritized correctness transparency and delivery speed over premature distributed complexity.

### Trade-offs

- **Pros**: fast iteration, lower ops burden.
- **Cons**: known throughput ceilings and distributed coordination gaps.

---

# PART 6: CHALLENGES

This section explains concrete challenge classes observed in code behavior and architecture boundaries. For each challenge: root cause, fix applied, and credible alternative solutions.

## Challenge 1: Performance pressure in proxy hot path

### Root cause

- High-frequency request loop combines parse, policy check, upstream IO, and synchronous DB logging in one worker.
- Logging is in-band (`log_to_db(...)` in `proxy/main.c`) and serialized by `log_mutex`.

### Fix applied

- Bounded queue + worker pool + semaphore.
- Socket timeout controls to prevent indefinite worker pinning.
- Busy-timeout and mutex strategy around SQLite writes.

### Alternative solutions

- Asynchronous event loop proxy implementation.
- Dedicated logging queue thread/process to decouple DB writes from request handling.
- Batch log writes with bounded flush interval.

---

## Challenge 2: Parsing failures on malformed and fragmented inputs

### Root cause

- Parser expects complete headers in available buffer and enforces strict grammar (`proxy/proxy_parse.c`).
- Current method acceptance is narrow (GET-centric).

### Fix applied

- Added explicit structural checks (`\r\n\r\n`, version format, bounds).
- Added normalization and reconstruction path to stabilize forwarding.

### Alternative solutions

- Incremental stateful parser supporting multi-chunk assembly robustly in current proxy loop.
- Integrate proven HTTP parser library for broader compatibility.
- Extend parser support incrementally with contract tests per method/form.

---

## Challenge 3: Rule matching correctness vs simplicity

### Root cause

- Exact-domain match logic with limited canonicalization in `is_domain_blocked(...)`.
- Schema contract mismatch risk across root SQL, models, and raw SQL.

### Fix applied

- Prepared statement query with dual host bind (raw + `www.`-stripped variant).
- Feed updater and manual add controls to keep table populated and operator-editable.

### Alternative solutions

- Shared canonicalization library used by proxy + updater + API routes.
- Domain trie/suffix strategy for subdomain family matching.
- Precomputed normalized rule tables with stricter migration governance.

---

## Challenge 4: SQLite contention and contract drift

### Root cause

- Multiple writers/readers across C and Python processes on same DB file.
- Mixed ORM + raw SQL evolution increases drift risk.

### Fix applied

- SQLite busy timeout.
- Mutex around critical proxy write sections.
- Batch insert in threat updater to reduce commit churn.

### Alternative solutions

- Introduce migration framework and schema checksum checks at startup.
- Move to external DB when concurrency thresholds are crossed.
- Split write-heavy telemetry from policy tables.

---

## Challenge 5: Real-time telemetry consistency

### Root cause

- Websocket deltas and REST aggregates are generated through separate timing paths.
- Polling interval and query timing can produce temporary inconsistency windows.

### Fix applied

- Hybrid state model in dashboard: bootstrap fetch + websocket stream.
- Periodic refetch behavior after delta events.

### Alternative solutions

- Unified event sourcing model with server-side derived snapshots per event tick.
- Broker-based pub/sub with versioned sequence offsets.
- Client-side reconciliation keyed by monotonic event IDs.

---

## Challenge 6: Interception reliability and UX truthfulness

### Root cause

- Interception decisions are heuristic (header signatures) and may misclassify.
- Success confirmation can be shown even when deeper persistence guarantees are imperfect.

### Fix applied

- Introduced `intercept_and_vault(...)` pipeline and vault metadata writes.
- Added explicit user-facing interception confirmation to avoid silent behavior.

### Alternative solutions

- Add hard acknowledgment checks before confirmation response.
- Persist interception job status with retry/failure semantics.
- Add richer MIME/content validation and allowlist controls.

---

## Challenge 7: Crypto pipeline and subprocess contract fragility

### Root cause

- API correctness depends on native binary mode outputs and return behavior.
- Parsing JSON from subprocess stdout is vulnerable to contract drift.

### Fix applied

- Standardized mode commands in encryptor (`encrypt`, `decrypt`, `sign_token`, `verify_token`).
- Added structured JSON outputs and route-level validation/error paths.

### Alternative solutions

- Statically linked service wrapper with typed IPC protocol.
- In-process bindings with strict interface contracts.
- Contract tests that run binary/API integration in CI.

---

## Challenge 8: Scaling concerns beyond local-first envelope

### Root cause

- In-memory locks (`sync_state`, rate limiter maps) are single-process scoped.
- SQLite and polling architecture have known horizontal scale limits.

### Fix applied

- Current design intentionally remains single-node optimized and explicit about limits.

### Alternative solutions

- Distributed lock/state backend for threat sync coordination.
- External cache/rate-limit store.
- Message bus for real-time pipeline and write decoupling.

---

# PART 7: LIMITATIONS

This section describes what the current system does not handle well, where it can break, and why those boundaries exist.

## Limitation 1: Full HTTP method/protocol compatibility is not guaranteed

- Parser path is strict and currently optimized for limited request forms in `proxy/proxy_parse.c`.
- Non-GET or unusual proxy request forms may fail parse and degrade handling.
- Break condition: clients using broader HTTP semantics than parser currently supports.

## Limitation 2: Partial request assembly is not fully robust in modern proxy path

- Current `proxy/main.c` request handling starts from first `recv` chunk for parse decisions.
- Fragmented header delivery can trigger parse failure paths.
- Break condition: large/fragmented request headers under certain network patterns.

## Limitation 3: Domain matching is mostly exact-match with light normalization

- `is_domain_blocked(...)` handles basic `www.` normalization only.
- Advanced canonicalization (punycode, trailing-dot variants, broad subdomain policy semantics) is limited.
- Break condition: malicious domains exploiting representation variants.

## Limitation 4: Schema drift can silently impact security behavior

- Mismatch potential exists between root `schema.sql`, ORM models, and raw SQL statements.
- Break condition: deployment initialized with schema variant incompatible with proxy/API assumptions.

## Limitation 5: Logging and policy checks share SQLite contention surface

- Under heavy throughput, lock contention can increase latency and drop observability fidelity.
- Break condition: sustained high write pressure with concurrent rule updates and traffic logging.

## Limitation 6: Interception relies on heuristics, not deep content intelligence

- Header-based triggers catch many but not all risky payload cases.
- False positives and false negatives are both possible.
- Break condition: payloads with misleading/absent content headers.

## Limitation 7: CONNECT tunnel visibility ends after establishment

- Policy check happens at CONNECT target boundary; encrypted in-tunnel payload inspection is not performed.
- Break condition: threats occurring inside established encrypted sessions after allowed handshake.

## Limitation 8: Real-time dashboard can show short-lived skew

- Event and aggregate update timings are not perfectly atomic across all paths.
- Break condition: burst traffic where websocket log deltas outrun aggregate recomputation.

## Limitation 9: Control-plane protections are strong but not globally distributed

- Rate limiting and sync state locks are process-local.
- Break condition: multi-instance deployments without shared coordination services.

## Limitation 10: Vault lifecycle semantics are operationally useful but not fully transactional across all edges

- File decrypt/share flows rely on subprocess and file-system steps that can fail at intermediate points.
- Break condition: partial failures between token validation, file operations, and response delivery.

## Limitation 11: Scalability architecture is intentionally deferred

- No broker-backed eventing, no external DB partitioning strategy, no multi-node policy consistency protocol yet.
- Break condition: scale requirements that exceed single-node SQLite + polling envelope.

## Limitation 12: Integration complexity is now the primary risk surface

- Multi-language boundaries (C, Python, C++, React) increase contract-management burden.
- Break condition: one layer changes interface assumptions without synchronized updates/tests across others.

---

## Limitation Summary in One Statement

NetShield is strong as a local-first, deeply inspectable security gateway platform, but it can break under schema drift, protocol edge variance, and distributed-scale assumptions unless contract governance and scaling architecture evolve in lockstep with features.

---

# PART 8: END-TO-END FLOW

This section explains, with exact execution semantics, what happens when a user sends traffic through NetShield. The flow is described in strict runtime order: **User -> Proxy -> Parsing -> Rule Engine -> Response**, then how the decision propagates into observability and control surfaces.

## 8.1 Primary Request Path (Gateway Traffic)

### Step 1: User emits request to proxy endpoint

The user’s browser or client is configured to use the proxy service port from `docker-compose.yml` (default `8888`). The TCP connection lands in `proxy/main.c:main()`, where `accept(...)` returns a client socket descriptor.

What is important here is that NetShield does not process this request inline in `main()`. It inserts the socket into a bounded queue via `enqueue(...)`. This is not a cosmetic implementation detail. It is the first reliability boundary in the flow: the system decides whether to admit work or shed load immediately.

If queue is saturated (`MAX_CONNECTIONS`), the request is dropped at admission. That outcome is intentional overload control and part of the real flow design.

### Step 2: Proxy worker claims request and initializes execution context

A worker thread in `proxy/main.c:worker_thread(...)` pulls the socket with `dequeue()`, acquires a semaphore slot (`sem_wait(&worker_sem)`), sets socket timeouts, and resolves client IP metadata (`getpeername` + `inet_ntop`).

This step creates the execution context used for all downstream decisions:

- request bytes,
- client identity,
- timing/lifetime constraints,
- DB handle for rule/log operations.

If the first `recv(...)` fails or returns empty, the flow ends here with cleanup. That means some user requests never reach parsing/rules by design, and this should be understood as a transport-level failure class, not a policy outcome.

### Step 3: Proxy classifies protocol path (CONNECT vs non-CONNECT)

The worker inspects the first bytes:

- `CONNECT ...` -> HTTPS tunnel path.
- otherwise -> HTTP parse path.

This branch is fundamental because the depth of inspectability changes immediately:

- CONNECT path can inspect only the authority in the handshake.
- HTTP path can parse method/path/headers and inspect first response headers.

### Step 4: Parsing stage (HTTP branch)

For non-CONNECT traffic, proxy allocates `ParsedRequest` and invokes `ParsedRequest_parse(...)` from `proxy/proxy_parse.c`.

Raw bytes become structured fields:

- method,
- protocol,
- host,
- port,
- path,
- headers.

Then the proxy applies canonical request behavior:

- forces `Connection: close`,
- ensures `Host` exists,
- rebuilds outbound request with `ParsedRequest_unparse(...)`.

If parsing fails, the request cannot proceed through normal rule/forward logic. This is one of the system’s key boundary conditions and explains why parser capability directly impacts enforcement coverage.

### Step 5: Rule engine evaluation (both CONNECT and HTTP paths)

Rule matching runs in `proxy/main.c:is_domain_blocked(...)` using local SQLite (`threats` table). The function checks both raw host and basic normalized host (`www.` stripped) with a prepared statement.

This is the policy critical point:

- result row -> blocked,
- no row -> allowed.

Policy corpus arrives through:

- feed ingestion (`api/threat_updater.py`),
- manual rules (`api/routers/threats.py:/add`).

Because this lookup is local, policy checks are fast and independent of API reachability during the request itself. The trade-off is strong schema contract sensitivity across C and Python layers.

### Step 6: Response execution branch

#### 6A: Blocked request

Proxy immediately responds with `HTTP/1.1 403 Forbidden`. It logs the event as blocked in `traffic_logs` through `log_to_db(...)`.

#### 6B: Allowed CONNECT request

Proxy resolves upstream host (`connectRemoteServer`), replies `HTTP/1.1 200 Connection Established`, then relays bytes bidirectionally in `handle_https(...)` with `select(...)` until EOF/error/timeout.

#### 6C: Allowed HTTP request

Proxy sends reconstructed request upstream, receives first response chunk, extracts status code heuristically, and chooses:

- normal passthrough streaming, or
- interception pipeline if downloadable/sensitive headers are detected.

### Step 7: Optional interception subflow

If headers match interception criteria in `proxy/main.c` (e.g., attachment disposition or selected MIME types), proxy calls `intercept_and_vault(...)` in `proxy/vault_helper.c`.

That path:

- streams payload through native encryptor subprocess,
- stores encrypted artifact in `/vault`,
- records vault metadata row,
- returns confirmation HTML to client instead of original payload.

This is where request flow becomes security-workflow flow, not just transport flow.

### Step 8: Logging and persistence finalization

Every completed branch attempts `log_to_db(...)` insertion into `traffic_logs` with:

- domain,
- method/path,
- status code,
- request/response sizes,
- blocked flag,
- client IP.

This log write is the canonical bridge from runtime behavior to analytics.

### Step 9: API materialization and live broadcast

Background task `api/websockets_manager.py:poll_database_for_updates()` scans new `traffic_logs.id` rows, emits websocket `new_log` events, and sends updated aggregate counters.

REST endpoints in `api/routers/traffic.py` provide snapshot views (`/logs`, `/stats`, `/chart`) used by initial page loads and periodic refreshes.

### Step 10: Frontend state reconciliation and operator visibility

`frontend/src/components/Dashboard.jsx`:

- bootstraps baseline from REST,
- applies websocket deltas,
- refreshes charts/stats.

The user ultimately sees:

- request allowed/blocked outcomes,
- traffic distribution trends,
- load indicators,
- anomaly overlays (from separate analysis path).

That completes the end-to-end flow from single request to operational evidence.

## 8.2 Flow Integrity Notes (Why this flow can drift)

- Parser failures remove requests from policy visibility in practical terms.
- Schema drift can make rule check silently less effective.
- Logging failures after response send produce “decision happened, analytics missing” gaps.
- Websocket and REST refresh timing can create short-lived dashboard skew.

These are not side notes; they are core to understanding how NetShield behaves under real stress and imperfect conditions.

---

# PART 9: MOST IMPORTANT FILES

This section identifies the files that actually control system behavior, not just supporting utilities.

## 9.1 Core Runtime Files

### `proxy/main.c`

This is the most critical runtime file in the entire project. It is the enforcement engine, transport router, and first observability producer. If this file is wrong, policy, performance, and telemetry all degrade simultaneously.

It contains:

- socket ingress loop,
- queue/worker concurrency model,
- CONNECT/HTTP branch logic,
- rule checks,
- interception trigger logic,
- traffic log writes.

### `proxy/proxy_parse.c` and `proxy/proxy_parse.h`

These define what “valid request” means for NetShield’s HTTP path. They are critical because filtering quality depends on accurate host/path extraction.

Any parser limitation is directly a policy limitation.

### `proxy/vault_helper.c`

This file is critical for interception integrity. It bridges network payload handling and vault cryptographic storage through subprocess/pipe orchestration.

It is where payload capture either becomes secure artifact handling or fails.

### `api/main.py`

This is control-plane bootstrap and lifecycle orchestration:

- DB initialization,
- auth seed/migration,
- middleware,
- background tasks (websocket poller + vault cleanup),
- router mounting.

If this file is misconfigured, API-level governance and housekeeping degrade quickly.

### `api/routers/traffic.py`

Critical for translating raw telemetry into consumable operational views:

- logs list,
- aggregate stats,
- chart buckets,
- websocket endpoint integration.

Without this file, proxy logs remain opaque rows rather than actionable observability.

### `api/websockets_manager.py`

Critical for “live” claim of the platform. It is the delta propagation engine from DB row inserts to frontend live stream.

### `api/routers/threats.py` + `api/threat_updater.py`

Together these form the policy lifecycle:

- source ingestion,
- sync controls,
- manual overrides,
- status introspection.

These files determine whether rule engine stays fresh or decays into stale defense.

### `api/routers/vault.py`

Critical because it turns crypto binary capabilities into operator workflows:

- upload encryption,
- share token generation/verification,
- controlled retrieval,
- decryption path.

### `api/encryptor/main.cpp`

This is cryptographic trust core:

- AES-256-GCM file operations,
- PBKDF2 key derivation,
- HMAC token signing/verification.

If this file has correctness issues, the vault’s security guarantees collapse.

### `frontend/src/components/Dashboard.jsx`

Most critical frontend file for operations: it fuses initial state, websocket stream, and derived metrics into the interface operators trust.

### `frontend/src/components/Threats.jsx`

Critical operational control UI for policy updates, manual blocks, and threat status validation.

### `frontend/src/components/Vault.jsx`

Critical workflow UI for secure file lifecycle from upload through decrypt/share retrieval.

## 9.2 Entry Points

- Proxy entry point: `proxy/main.c:main`.
- API entry point: `api/main.py` (module-level init + FastAPI app + startup hooks).
- Frontend entry points: `frontend/src/main.jsx` and `frontend/src/App.jsx`.
- Crypto engine entry point: `api/encryptor/main.cpp:main`.

## 9.3 Critical Logic Hotspots

- Rule decision: `proxy/main.c:is_domain_blocked`.
- Traffic branch execution: `proxy/main.c:worker_thread`.
- Request structural parse: `proxy/proxy_parse.c:ParsedRequest_parse`.
- Threat ingest + commit batching: `api/threat_updater.py:stream_parse_hosts` and `commit_batch`.
- Live event materialization: `api/websockets_manager.py:poll_database_for_updates`.
- Vault token security logic: `api/encryptor/main.cpp` token sign/verify branches.

---

# PART 10: INTERVIEW PREP

These are deep, realistic responses to likely interview questions about NetShield.

## Q1: Tell me about NetShield.

NetShield is a local-first security gateway platform that combines real-time proxy enforcement, threat-intelligence-driven domain filtering, live traffic observability, and encrypted file vault workflows in one architecture. The proxy core in `proxy/main.c` makes request-time allow/block decisions and logs outcomes to shared persistence. The FastAPI layer in `api/` turns those events into analytics and control endpoints, while the React frontend in `frontend/src/components` provides an operator interface for monitoring, policy updates, and secure file operations. The vault pipeline uses native crypto (`api/encryptor/main.cpp`) with AES-GCM and token signing, which elevates the system from simple network filtering to full defensive workflow orchestration.

## Q2: Why did you build it?

The core motivation was that security controls are often fragmented: one tool blocks, another logs, another stores suspicious files. That fragmentation creates blind spots and weak trust loops. NetShield was built to unify enforcement, evidence, and secure handling in one traceable codebase. By keeping policy decisioning, telemetry generation, and operator controls tightly coupled, the system makes it easier to answer practical incident questions: what was blocked, why, when, and how it impacted traffic posture.

## Q3: What challenges did you face?

The hardest challenges were not the first socket loop or first dashboard chart. The hardest challenges were integration contracts across layers:

- parser strictness versus compatibility,
- schema drift across C SQL, Python ORM, and raw SQL routes,
- contention and durability trade-offs in shared SQLite,
- subprocess contract consistency for crypto workflows,
- real-time UX consistency between websocket deltas and REST aggregates.

These were solved incrementally through bounded concurrency architecture, stricter parser boundaries, batched ingestion, live telemetry patterns, and explicit route-level controls.

## Q4: What trade-offs did you make?

NetShield chooses local-first clarity over early distributed complexity. Shared SQLite and polling-based live updates are deliberate trade-offs that simplify deployment and debugging at the cost of scale ceilings. Parser strictness favors deterministic behavior over broad HTTP compatibility early on. Local proxy SQL checks favor latency and resilience over looser component coupling. Subprocess crypto integration favors primitive control and separation over minimal overhead.

## Q5: How would you scale it?

I would scale in contract-first order, not infra-first order:

1. Introduce formal migrations and schema contract tests across C/Python layers.
2. Improve parser compatibility with incremental conformance tests.
3. Decouple logging from hot path via queue/batch writer.
4. Move threat sync and rate limits to shared coordination backend.
5. Introduce external DB and event bus when load justifies complexity.

This sequence avoids scaling fragile contracts and turning silent correctness issues into distributed incidents.

---

# PART 11: SIMPLIFIED REVISION

## 11.1 NetShield in 10 points

1. NetShield is a gateway proxy that inspects and routes outbound traffic.
2. It parses requests and extracts host/path for policy decisions.
3. It checks domains against a threat table before forwarding.
4. It blocks known-bad targets with explicit denial responses.
5. It logs every request outcome into shared persistence.
6. API services transform logs into stats, charts, and live streams.
7. Threat feeds update rule corpus through managed ingestion endpoints.
8. Frontend provides operator controls for monitoring and policy actions.
9. Vault workflows encrypt and share sensitive files securely.
10. The architecture is local-first and optimized for transparency and iterative hardening.

## 11.2 NetShield in 5 points

1. A C proxy enforces domain policy in real time.
2. A Python API manages intelligence, analytics, and control endpoints.
3. A React frontend gives live operational visibility and controls.
4. A native C++ crypto engine secures vault artifacts and tokens.
5. Shared state glues all layers together, which is powerful but contract-sensitive.

## 11.3 NetShield in one paragraph

NetShield is an integrated security gateway system that routes user traffic through a custom C proxy, parses and evaluates requests against an updatable threat intelligence corpus, and produces real-time operational telemetry through a FastAPI control plane and React dashboard. It extends beyond simple blocking by incorporating encrypted vault workflows backed by a native OpenSSL-based engine, enabling secure capture, storage, and controlled retrieval of sensitive payloads. The design prioritizes deterministic behavior, traceability, and local deploy simplicity, while accepting explicit trade-offs around schema governance and distributed scalability that are now the main focus of future hardening.

---

# PART 12: FUTURE IMPROVEMENTS

This section focuses on concrete, high-value next steps grouped by scalability, security, and architecture quality.

## 12.1 Scalability Improvements

- Replace in-band request logging with async buffered writer to reduce hot-path latency.
- Move from SQLite to external transactional store once concurrent write/read thresholds are exceeded.
- Introduce event bus for telemetry propagation to eliminate poll-loop lag and improve fan-out behavior.
- Add distributed-safe sync locking for threat updates across multiple API instances.
- Externalize rate-limit state to shared backend for horizontal consistency.

## 12.2 Security Upgrades

- Enforce schema-contract integrity checks at startup to prevent silent fail-open rule degradation.
- Expand domain canonicalization (IDN/punycode/trailing-dot/subdomain policy semantics).
- Harden parser to safely support more HTTP methods/forms while preserving strict validation.
- Parameterize all SQL writes in C path to reduce injection/formatting risk from raw string interpolation.
- Add explicit interception job status verification before client-facing success confirmation.
- Strengthen secret management posture (rotation strategy, environment sourcing policy, secret scanning gates).

## 12.3 Architecture Improvements

- Standardize data access model (reduce ORM/raw-SQL drift by formalized repository patterns or strict schema adapters).
- Add contract tests spanning C proxy, Python API, and crypto subprocess outputs.
- Build explicit domain model docs for policy, telemetry, and vault record lifecycles.
- Introduce versioned event schemas for websocket payloads and frontend reconciliation.
- Add reliability patterns for vault flows (idempotent operations, retriable states, explicit failure envelopes).
- Modularize proxy branch handlers further (CONNECT, HTTP, interception) for easier testability and bounded change impact.

## 12.4 Suggested Implementation Order

1. Schema migration and contract verification.
2. Parser and rule canonicalization hardening.
3. Hot-path logging decoupling.
4. Distributed coordination primitives.
5. Event bus + external DB migration.

This order minimizes risk by fixing correctness foundations before introducing higher distributed complexity.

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
