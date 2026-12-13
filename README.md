# Smartphone Solutions

Website for Smartphone Solutions, a phone and computer repair shop at Kariakoo Complex, Salima Town, Malawi.

## What the site shows

- **Services:** phone repairs, flashing and supported unlocking, PC and laptop repair, Windows and Microsoft Office installation, antivirus, A3 colour printing, lamination, and website design and hosting
- **Accessories:** chargers, cables and more, with photos. A price shows once the shop sets it.
- **About us** and **Visit and contact us**, with the shop's address

The shop does not sell phones.

## How it is built

Next.js, React, TypeScript and Tailwind CSS. The site builds to plain files in the `out/` folder, so it can be hosted anywhere for free.

## Run it on your computer

You need Node 20 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # makes the out/ folder for hosting
```

Most of the site text lives in `src/content.ts`. Accessories are in `src/data/accessories.json`.

## Accessories dashboard

A small dashboard for changing accessory photos, photo descriptions and prices. It runs only on the shop's computer and needs a login.

```bash
npm run admin    # http://127.0.0.1:4400
```

- The first visit asks you to create a username and a password of at least 10 characters. The login is stored scrambled in `admin/.auth.json`, which is never uploaded.
- Five wrong passwords lock sign-in for 15 minutes.
- Forgot the password? Run `npm run admin:reset`, type `RESET`, and set a new one.

After changing prices, run `npm run build` and upload the new `out/` folder.

Docker (optional): `docker compose --profile dev up --build -d` runs the site at http://127.0.0.1:3020, and `--profile admin` runs the dashboard at http://127.0.0.1:4400. See `compose.yaml`.
