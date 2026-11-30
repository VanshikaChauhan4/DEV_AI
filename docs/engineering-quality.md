# Engineering quality additions

## Secret Shield request protection
The Spring Boot endpoint POST /api/tools/secrets now has a per-client fixed-window limiter:
- Limit: 30 requests per client IP in a 60-second window.
- Requests over the limit receive HTTP 429 and Retry-After: 60.
- The key uses the servlet remote address; forwarded headers are not trusted.
- State is held in process memory, bounded to 10,000 tracked client keys, and resets on restart.
- This is a single-instance prototype safeguard, not a distributed limiter. Multi-instance deployment needs a shared store and gateway policy.

The scanner remains local and rule-based. A match means a value resembles a credential format; it does not establish that a credential is active or compromised.

## Test coverage added
Run the backend test suite from the repository root:
```bash
cd backend
mvn test
```
New tests cover fixed-window limits, per-client isolation, expiry, clock rollback, the HTTP 429 contract, and 15 labelled Secret Shield inputs (8 expected detections and 7 expected non-detections).
The 15-case set is a small regression fixture, not a statistically representative benchmark. Report its pass rate only after the test suite has actually run.

## Docker
Build from the repository root:
```bash
docker build -f backend/Dockerfile -t devmind-backend .
docker run --rm -p 8080:8080 -v devmind-data:/app/data devmind-backend
```
The container uses Java 17 and builds the Spring Boot JAR with Maven. The default datasource is the existing file-backed H2 database under ./data; mount a volume at /app/data to retain it.

## Performance measurement
Use scripts/benchmark-secret-shield.ps1 against a running local backend. Run before and after any optimization with the same machine, payload, request count and server conditions. The script reports observations; it does not claim a performance gain by itself.

## Current architecture and trade-offs
- React + TypeScript + Vite frontend.
- Java 17 + Spring Boot REST backend.
- H2/JPA persistence for workflow and agent execution history; PostgreSQL is a runtime dependency/configuration option.
- Separate FastAPI risk-estimate service. Its current estimate is a transparent arithmetic baseline, not a trained or calibrated ML model.
- GitHub integration reads public repository metadata, a capped file tree, languages and README context; it does not clone or crawl all source files.
- Workflow stages are demonstrative. The app does not autonomously modify a target repository, execute its tests, push commits or create pull requests.
- Secret Shield is a local heuristic scanner. It does not call an LLM and masks values in findings, but it is not a complete security audit.