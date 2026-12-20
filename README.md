# Homyz Estate Corp

[Open Homyz](https://hoymz-estate-corp-black.vercel.app/) · [Search homes](https://hoymz-estate-corp-black.vercel.app/properties)

Homyz is a real estate portfolio app for searching homes for sale and rent, comparing options, and requesting a viewing. A viewing is a half-hour appointment. It does not reserve accommodation, transfer title, collect payment or establish a tenancy.

## Try the visitor flow

Search for Dhaka, switch between buying and renting, choose a budget, or open the neighborhood map. Save a search to rerun it later. Compare up to three homes by price, floor area, location, rooms and parking.

The catalog includes 16 illustrative listings across 11 countries. Photos, names, locations and USD prices are sample data. Practice tours stay in the current browser. They never contact a real agent. [Photo sources](client/PHOTOGRAPHY.md) and [OpenStreetMap attribution](https://www.openstreetmap.org/copyright).

## Try the member flow

1. Create a username and a unique password. Guest favorites and searches stay separate from account data.
2. Use **List a property** to publish a home. Choose a property time zone, upload photos or add supported image URLs. Optional coordinates are approximate. Only post information and images you can share publicly.
3. In another browser profile, create a visitor account, open the listing and request an in-person or video appointment. Leave a private note if needed.
4. As owner, refresh **My listings**, then confirm or decline. Include meeting instructions in the private reply. A video appointment requires a separate conferencing service.
5. The visitor can refresh **My tours**, export a confirmed appointment to a calendar, reschedule or cancel. Rescheduling requires a new approval. Pausing hides a listing from search. Review existing requests separately.

## Local development

Use Node 24 and npm. The server uses Express, Prisma 6 and MongoDB. Run a replica set for transactions. The React client uses Vite and React Router.

- In server run `npm ci`. Set `MONGODB_URI` to a private replica set database in the process environment and run `npm start`. See [the example](server/.env.example). The default port is 3000.
- In client run `npm ci`, then `npm run dev`. Open http://localhost:5173. Vite proxies /api to the local server. For production use `npm run build`.
- In each directory run `npm test`. The server test starts an isolated MongoDB replica using mongodb-memory-server-core. The initial test run needs a MongoDB binary download. Tests do not use the production database.

## Deployment and data handling

The Vercel frontend uses the client root and proxies /api to the server project. The backend reads only MONGODB_URI. Never commit environment files. The original exposed credential must be revoked at its provider even after removing it from the working tree. Legacy data is not imported.

Sessions use an HTTP-only cookie, a server-side digest and a seven-day lifetime. Passwords are salted and hashed with scrypt. The API determines ownership from the session. MongoDB transactions reserve both property and visitor slots. The property clock is authoritative. Prices are in USD, monthly for rentals.

Local member accounts are the default. The optional Auth0 integration requires the exact callback origin in the tenant dashboard, matching API audience and issuer, ENABLE_AUTH0=true on the server and VITE_ENABLE_AUTH0=true at client build time. The original callback was rejected, so that path is disabled.

## Scope and operations

This is a portfolio release. It has no brokerage partnerships, live listing feeds, listing verification, email alerts, automatic password recovery, payment processing or built-in video calls. The owner manages requests in the app. Before commercial use, add abuse reporting, identity verification, backup and account recovery, upload retention and stronger moderation. Set storage quotas and monitor Atlas utilization. Listings without map coordinates remain available in list view.
