This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Accessories dashboard

A local-only dashboard for updating accessory photos, photo alt text and prices. It runs on this Mac only and is protected by a username and password.

```bash
npm run admin   # opens on http://127.0.0.1:4400 (set ADMIN_PORT to change)
```

Changes are written to `src/data/accessories.json` and new photos to `public/products/`. A price shows on the site once it is set; "Clear price" hides it again. To publish: run `npm run build`, then deploy the `out/` folder as usual. Photo conversion uses macOS `sips` and `cwebp`.

**Login.** The first time you open the dashboard it asks you to create a login (username and a password of at least 10 characters). It is stored hashed in `admin/.auth.json`, which is git-ignored. After that you sign in on each visit (sessions last 12 hours and end when the server restarts), and the key icon in the sidebar changes the password. After 5 wrong attempts sign-in locks for 15 minutes. If you forget the password, run `npm run admin:reset`, type `RESET`, and the next start asks you to create a new login.
