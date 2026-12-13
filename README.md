# EkoFlow Engineer Points (ekoflow.cloud)

Cloudflare Worker with static assets. `src/worker.js` asks for a login (HTTP Basic auth; only a SHA-256 hash of the password is stored), then serves the files in this folder.
`board.json` holds engineer points per day worked and ladder steps only. It is updated weekly (Mondays) from the Tradify job sheet export.
Never commit revenue, invoice or customer data, or a plain-text password, to this repository.
