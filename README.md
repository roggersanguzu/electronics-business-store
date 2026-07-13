# Musema Electronics Business Management System

A database-backed Next.js system for the Musema Electronics storefront and operations workspace. Runtime business data is stored in MongoDB. Product and document files are uploaded directly to Cloudinary; MongoDB stores their secure URLs and metadata.

## Configure and start

1. Open the existing ignored `.env` file.
2. Add the MongoDB Atlas, Cloudinary, Resend, and Upstash credentials.
3. Use a MongoDB Atlas cluster or replica set because checkout and fulfilment use transactions.
4. Seed categories, products, settings, and the first Super Administrator.

```bash
npm install
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. Sign in at `/admin/login` using the `PRIMARY_ADMIN_EMAIL` and `PRIMARY_ADMIN_PASSWORD` values.

## Persistence layout

```text
src/server/
├── auth/                 # Signed sessions, permissions, admin API checks
├── config/               # Server-only environment access
├── db/
│   ├── mongodb.ts        # Cached Mongoose connection
│   └── models/           # MongoDB collection schemas and indexes
├── integrations/         # Cloudinary, Resend, and Upstash adapters
├── queries/              # Storefront, account, and admin database reads
├── services/             # Transactional cart/order workflows
└── validation/           # Zod input validation
```

MongoDB collections cover users/admins, addresses, products, categories, carts, wishlists, orders, payments, invoices, inventory movements, notifications, Cloudinary assets, contact messages, audit logs, webhook events, and system settings.

## Media flow

1. An authenticated administrator requests a short-lived signature from `/api/media/signature`.
2. The browser uploads the file directly to Cloudinary.
3. `/api/media` stores the Cloudinary `publicId`, `secureUrl`, dimensions, format, byte size, folder, and ownership metadata in MongoDB.
4. The product record stores the same Cloudinary references for efficient catalogue rendering.
5. Deletion removes the Cloudinary asset and its MongoDB media record.

Local SVGs in `public/products` are code-owned empty-image placeholders only; uploaded business media is not stored on the application filesystem or inside MongoDB.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for data boundaries, transactions, security, and API coverage.
