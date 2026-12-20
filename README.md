# Madipro Frontend

React (Vite) + Redux Toolkit + Tailwind CSS storefront for Madipro.

## Setup

1. `npm install`
2. Create a `.env` file with `VITE_API_URL` (your backend, ending in `/api`, e.g. `http://localhost:5000/api`) and `VITE_GOOGLE_CLIENT_ID` (optional; leave out to hide Google sign-in).
3. Start the backend first (port 5000), then `npm run dev`. Opens at `http://localhost:5173`.
4. `npm run build` makes the production files in `dist/`.

## Features

- **Buyer**: browse and search products, cart, wishlist, checkout with Razorpay, order history with cancel and refund, prescription upload, reviews, notifications.
- **Seller** (`/seller`): products, orders (mark shipped / delivered), sales dashboard.
- **Admin** (`/admin`): users and sellers, products, orders, prescriptions, messages, dashboard.
- Login with email (verified by email link) or Google. Forgot / reset password.

Payments are switched on in `src/utils/features.js` (`PAYMENTS_ENABLED`). Set it to `false` to show "Checkout coming soon" instead.
## Deploy (Vercel / Netlify / Cloudflare Pages)

- Build command `npm run build`, output folder `dist`.
- Set `VITE_API_URL` (your live backend + `/api`) and `VITE_GOOGLE_CLIENT_ID` in the host's environment settings, then redeploy (Vite bakes them in at build time).
- Page refreshes on routes like `/products/123` work because of `vercel.json` (Vercel) and `public/_redirects` (Netlify / Cloudflare Pages). GitHub Pages is not suitable for this router.
- Backend `CLIENT_URL` must equal this site's URL, and `COOKIE_SAMESITE=none` is needed when the two are on different domains.

## Checks

- `npm run lint`: eslint (errors fail, warnings are advice).
- A crash in any component shows a "Something went wrong" page (`ErrorBoundary`); API / network failures show a message through the toast notifications.
