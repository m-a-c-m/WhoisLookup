# 📇 WHOIS Lookup — Free Online Tool

**Free WHOIS Lookup.** Look up the registration details of a domain: registrar, creation, last update and expiry dates, status and nameservers, read over RDAP. No sign-up, no ads, no API key required.

🌐 **Live demo:** [miguelacm.es/tools/whois-lookup](https://miguelacm.es/tools/whois-lookup)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ Features

- **📇 Registration data:** Registrar, creation, last update and expiry dates, and the domain's status codes.
- **⏳ Expiry countdown:** Shows how many days remain before the registration expires, highlighted when it is under 30 days.
- **🌍 RDAP protocol:** Uses RDAP, the modern registration data service that replaces WHOIS text output. It queries rdap.org and falls back to the IANA RDAP service if needed.
- **🔒 Safe fetching:** Requests are made from the server through a guard that blocks private and internal addresses, pins DNS to the validated IP, and checks every redirect.
- **⚡ Fair usage:** Rate limited to 10 lookups per minute per client.
- **📦 Embeddable:** Use it as an iframe on any website.
- **📖 Open source:** MIT license, use it freely.

---

## 🚀 Quick start

```bash
git clone https://github.com/m-a-c-m/WhoisLookup.git
cd WhoisLookup
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), type a domain such as `example.com` and press **Look up**.

You can also call the API directly:

```bash
curl "http://localhost:3000/api/whois?domain=example.com"
```

The response includes `registered: true` with the registration data, or `registered: false` when no registration is found. If the registry data cannot be retrieved, it returns `rdapFailed: true`.

### Environment variables (optional)

```env
NEXT_PUBLIC_SITE_URL=https://miguelacm.es/tools/whois-lookup
NEXT_PUBLIC_EMBED_URL=https://miguelacm.es/embed/whois-lookup
```

---

## 📦 Embed on your website

```html
<iframe
  src="https://miguelacm.es/embed/whois-lookup"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="WHOIS Lookup — miguelacm.es"
  loading="lazy"
></iframe>
```

### Link with attribution (recommended for backlink)

```html
<a href="https://miguelacm.es/tools/whois-lookup" target="_blank" rel="noopener">
  WHOIS Lookup — free tool by MACM
</a>
```

> 💡 The link option generates a real backlink that benefits the project.

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org) | 16 | React framework + API routes |
| [TypeScript](https://www.typescriptlang.org) | 5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Styling |
| [Zod](https://zod.dev) | 4 | Input validation |

---

## 📄 License

MIT © [Miguel Ángel Colorado Marin (MACM)](https://miguelacm.es)

Built by **[MACM](https://miguelacm.es)** — Full Stack Developer & Cybersecurity Specialist from Guadalajara, Spain.

- 🌐 Portfolio: [miguelacm.es](https://miguelacm.es)
- 💼 LinkedIn: [linkedin.com/in/macm](https://www.linkedin.com/in/macm/)
- 🐙 GitHub: [github.com/m-a-c-m](https://github.com/m-a-c-m)
