# Backend tests

Pytest checks cover collection, parsing, public projections, review policies, account/submission boundaries and deployment preparation. Tests use temporary databases and fake/provider fixture responses.

Install the root Python requirements, then run from the repository root:

```bash
mkdir -p data/local-checks
CTF_DATABASE="$PWD/data/local-checks/test-default.sqlite3" \
CTF_LEARNING_REVIEW_DATABASE= CTF_ENABLE_MANUAL_FETCH=0 \
.venv/bin/python -m pytest -q
```

Pass specific test paths for a focused run. Never point test defaults at a served, scheduled or production store. Browser tests live in [frontend/e2e/](../frontend/e2e/); the maintained frontend gate is `npm --prefix frontend run test:beta`. Integration browser configurations start disposable servers and have their own setup requirements.

Test results establish behavior under their fixtures, not current organizer availability or successful delivery through real identity/email providers. See [RUN_LOCAL.md](../RUN_LOCAL.md#checks) for the full verification workflow.
