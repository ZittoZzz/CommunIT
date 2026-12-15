# Deployment preparation

These files prepare a separately configured backend deployment. Templates are inactive: copying the repository does not install services, enable collection, activate accounts or send mail.

- `requirements.txt` adds the production server dependencies.
- `azure-vm/` contains example environment files, Caddy configuration, systemd service/timer templates and storage/configuration preflight checks.
- The frontend-only Vercel build is documented in [static deployment](../docs/vercel-static-preview.md); it has no API or collector.

Read [Azure + Vercel preparation](../docs/azure-vercel-beta.md), [readiness qualification](../docs/readiness-qualification.md) and [account deployment](../docs/google-accounts.md) before using these templates. Listing, learning-overlay, account, submission and owner stores have separate roles. Do not treat source export as data reconciliation or activation.

The Azure beta now uses Caddy routing and the normal backend build, including homepage/event metadata and the branded PNG. See [current Azure deployment](../docs/azure-beta-2026-12-07.md) for verified state, recovery and unfinished collector/mail work. Keep real credentials in private backend configuration, never in templates or `VITE_` variables.
