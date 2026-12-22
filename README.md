# English Speaking Trainer
Stable frontend: https://octaviocriollo.github.io/english-speaking-trainer/
Development: experiment/ise-backend. Reuse existing topics; generate personalized dialogue through backend, not frontend. See docs/ISE-UNIVERSAL-ROADMAP.md and docs/ISE-BACKEND-LAB.md.
## Status
Initial API and structural validator passed GitHub Actions run 51040508945. No public backend yet. Main remains stable. See docs/ISE-STATUS.md for recovery and next steps.
## Local lab
docker compose -f deployment/compose.yaml up --build
API: http://127.0.0.1:8000/docs. Do not expose unauthenticated laboratory or submit personal data.
