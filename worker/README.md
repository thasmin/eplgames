# EPL Widget API Proxy

A Cloudflare Worker that proxies requests to football-data.org, keeping your API key secure and adding caching for better performance.

## Setup

1. Install dependencies:
   ```bash
   cd worker
   npm install
   ```

2. Login to Cloudflare (first time only):
   ```bash
   npx wrangler login
   ```

3. Add your API key as a secret:
   ```bash
   npx wrangler secret put FOOTBALL_DATA_API_KEY
   ```
   When prompted, paste your football-data.org API key.

4. Deploy:
   ```bash
   npm run deploy
   ```

After deploying, you'll get a URL like `https://epl-widget-api.<your-subdomain>.workers.dev`.

## Configure the App

Update your app's `.env` file to use the worker:

```
API_BASE_URL=https://epl-widget-api.<your-subdomain>.workers.dev
```

## Local Development

Run the worker locally for testing:

```bash
npm run dev
```

This starts a local server at `http://localhost:8787`.

## Cache Behavior

The worker caches responses to reduce API calls:

- **Standings**: 5 minutes
- **Matches**: 1 minute (for live score updates)
- **Other**: 2 minutes

Cached responses include an `X-Cache: HIT` header.
