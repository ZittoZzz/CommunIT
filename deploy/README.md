# Deployment preparation

These files prepare a separately configured backend deployment. Templates are inactive: copying the repository does not install services, enable collection, activate accounts or send mail.

- `requirements.txt` adds the production server dependencies.
- `azure-vm/` contains example environment files, Caddy configuration, systemd service/timer templates and storage/configuration preflight checks.
- The frontend-only Vercel build is documented in [static deployment](../docs/vercel-static-preview.md); it has no API or collector.

Read [Azure + Vercel preparation](../docs/azure-vercel-beta.md), [readiness qualification](../docs/readiness-qualification.md) and [account deployment](../docs/google-accounts.md) before using these templates. Listing, learning-overlay, account, submission and owner stores have separate roles. Do not treat source export as data reconciliation or activation.

Azure hosting still needs its own routing configuration. Homepage metadata and its PNG also need carrying into the normal/backend build when migrating from the static site. Keep real credentials in private backend configuration, never in templates or `VITE_` variables.
