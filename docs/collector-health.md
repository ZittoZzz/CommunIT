# Collector health

The collector exits 1 when any active source fails, even when another source saves useful updates. It also exits 1 when no active source succeeds or the run cannot finish. Disabled sources, policy restrictions and manual review sources are excluded. Ordinary partial results retain their warnings and count as successful; automatic-review network errors do not. Saved updates from successful sources remain available.

The JSON report includes `state`, `stage`, `health`, expected source IDs and the individual source results. `state: completed` means the orchestration finished, not that every source succeeded. Use `health.status` or the exit code for the outcome. Reports and source health retain actual observation times; a skipped cooldown does not create a new verification.

## Check freshness without collecting

From the repository root, for the existing scheduled local profile:

```sh
.venv/bin/python -m backend.collection_health \
  --database data/search-motion/local-preview.sqlite3 \
  --config data/local-preview-sources.json
```

For another installation, explicitly supply that collector's database and full source profile. This opens the existing database read-only; it does not initialize schemas, fetch pages, run retention, send email or copy events to the served preview.

Exit 0 means the latest run finished within 36 hours, has valid timestamps and report structure, and successfully covers every active source in the supplied profile. `--max-age-hours` changes the freshness limit. Exit 1 covers missing/unreadable databases, no runs, unfinished runs, stale evidence, failed sources, review fetch errors, malformed reports and missing configured sources. An unfinished current run is reported as unfinished; invoke after collection or let an external monitor account for the collection window. No older successful run masks a newer failure.

A newest run selected with `--source` may fail the full-profile check because it did not check every source. This is intentional. Existing completed reports without the newer lifecycle fields remain supported through their stored completion time and source results. The database is authoritative after process termination; a previous JSON report file can still describe an older run.

## Operational boundary

The installed local service already has a 15-minute watchdog. Keep a process-level deadline in other schedulers: DNS lookup, sequential address attempts and a slowly streamed response can outlast Requests' per-operation timeout. Socket enforcement applies to the Python Requests transport. The separate AWS Playwright renderer retains its existing route restrictions and budgets; browser egress and target-host Chromium execution need their own deployment verification.

No monitoring service or notification destination is activated by these changes. An external monitor can invoke the command and alert on a nonzero exit. Target-host full collection timing, resource usage, backup restoration and failure-alert delivery still require operational verification. The scheduled database and served snapshot intentionally remain separate.

Implementation and offline regression evidence: `data/collector-hardening-2026-12-05/`.

## VM monitoring template

`deploy/azure-vm/communit-health.service` and `.timer` provide an inactive,
read-only half-hour health check with the full source profile and a 36-hour limit.
The health process has no network and no private owner/account access. Its JSON
report and exit status go to the host journal. No template has been installed or
enabled by the December 6 work, and no alert recipient or transport is configured.

At target-host qualification, connect failed-unit/health-result monitoring to the
reviewed operator destination. In a disposable store exercise: fresh complete
success → failed source → stale run → missing active-source coverage → fresh
complete recovery. Confirm the recipient sees failure and recovery messages,
without exposing submitted content or account identities. Keep collection and
notification activation gates separate from this read-only health timer.
