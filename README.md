# Railway + Cloudflare PoC

Minimal Next.js application for testing HTTP connectivity from Iranian networks to a backend hosted on Railway.

Compare two scenarios against the **same** Next.js app and `/api/ping` endpoint:

1. Direct client → Railway public domain
2. Client → Cloudflare Proxy (orange cloud) → Railway custom domain

This project is connectivity-only. It does not include authentication, databases, or business logic.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and use the diagnostic dashboard, or call the API directly.

## Local API Test

```bash
curl http://localhost:3000/api/ping
```

Expected shape:

```json
{
  "success": true,
  "message": "Hello from Railway!",
  "timestamp": "2026-11-30T10:30:00.000Z",
  "request": {
    "host": "localhost:3000",
    "cfRay": null,
    "cfConnectingIp": null,
    "xForwardedFor": null,
    "xForwardedProto": null
  }
}
```

Missing headers are returned as `null`. Cloudflare headers appear only when the request passes through Cloudflare Proxy.

## Production Build

```bash
npm run build
npm run start
```

Railway sets `PORT` automatically. `next start` respects the hosting environment port; do not hardcode ports.

## Railway Deployment

Application configuration is already a standard Next.js Node.js app (`npm run build` + `npm run start`). No Dockerfile or external services are required.

1. Push this repository to GitHub.
2. In [Railway](https://railway.app), create a new project.
3. Choose **Deploy from GitHub repo** and select this repository.
4. Railway should detect the Next.js/Node app and use the npm scripts above.
5. After deploy succeeds, open the service **Settings → Networking / Public Networking** and generate a Railway public domain (for example `*.up.railway.app`).
6. Test the direct Railway endpoint:

```bash
curl https://YOUR-APP.up.railway.app/api/ping
```

Also open the Railway URL in a browser and click **Test API** on the homepage.

## Cloudflare Configuration

DNS and SSL are configured **outside** this application. The app only reads diagnostic headers when Cloudflare is in front.

### 1. Add a custom domain on Railway

1. In the Railway service, add your custom domain (for example `api.example.com`).
2. Copy the DNS records Railway provides (usually a CNAME target and a verification TXT record).

### 2. Configure DNS in Cloudflare

1. In Cloudflare DNS for your zone, create a **CNAME** record:
   - **Name**: your subdomain (for example `api`)
   - **Target**: the Railway-provided hostname
   - **Proxy status**: **Proxied** (orange cloud) for the connectivity test through Cloudflare
2. Add the Railway domain verification **TXT** record exactly as Railway specifies.
3. Set the TXT record to **DNS only** (grey cloud). Verification records should not be proxied.

> Application code does not manage DNS. Cloudflare Proxy vs DNS-only is entirely a DNS setting.

### 3. SSL/TLS

1. In Cloudflare, open **SSL/TLS**.
2. Use **Full** or **Full (strict)** so HTTPS from clients to Cloudflare and from Cloudflare to Railway remains encrypted end-to-end.
3. Prefer **Full (strict)** once Railway presents a valid certificate for the custom domain.

### 4. Test the Cloudflare-proxied endpoint

```bash
curl https://api.example.com/api/ping
```

When proxied, the JSON `request` object should typically include non-null values for:

- `cfRay`
- `cfConnectingIp`
- and often `xForwardedFor` / `xForwardedProto`

Compare that response with the same path on the direct Railway domain. Both must hit the same deployment; only the network path differs.

## What is in the app vs what is outside

| Concern | Where it lives |
| --- | --- |
| `/api/ping`, dashboard UI, no-cache headers | This Next.js repository |
| Railway public domain / custom domain attachment | Railway dashboard |
| CNAME, TXT verification, orange-cloud proxy, SSL mode | Cloudflare DNS / SSL settings |

## Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint ."
  }
}
```
