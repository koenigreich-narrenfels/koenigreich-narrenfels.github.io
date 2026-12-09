# Tubetal – source for the hourly cloud update

GitHub Actions (`.github/workflows/update.yml` on branch `main`) checks out this branch every hour, unpacks the
encrypted town state (`cloud/state.enc`), syncs with YouTube, rebuilds the site and publishes it to `main` (GitHub Pages).
The town state is encrypted (AES-256-GCM); the key exists only as a repository secret.
