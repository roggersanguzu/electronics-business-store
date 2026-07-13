# Musema Electronics architecture

## Data ownership

- MongoDB is the source of truth for every customer, catalogue, cart, order, payment, invoice, inventory, notification, settings, staff, and audit record.
- Cloudinary is the source of truth for media bytes. MongoDB stores only Cloudinary secure URLs, public IDs, and technical metadata.
- Upstash Redis stores disposable rate-limit counters and short-lived cache entries. It is never the only copy of business data.
- Resend delivers transactional email. Every delivery attempt is recorded in the MongoDB `notifications` collection.
- No runtime page imports mock business data.

## MongoDB collections

Mongoose schemas live in `src/server/db/models`:

- `users`: customers, administrators, Super Administrators, embedded delivery addresses, permissions, lifecycle state, and password hashes.
- `categories`, `products`: catalogue data, stock counters, Cloudinary image references, pricing, visibility, and search indexes.
- `carts`, `wishlists`: customer and anonymous-session shopping state.
- `orders`: customer/delivery snapshots, item snapshots, totals, payment choice, state, and status history.
- `payments`, `invoices`: reconciliation and Cloudinary-backed invoice documents.
- `inventorymovements`: append-only purchase, sale, reservation, release, return, and adjustment history.
- `notifications`: in-app, email, and SMS delivery records.
- `mediaassets`: Cloudinary asset URLs and ownership metadata.
- `auditlogs`: sensitive administrative and transactional activity.
- `contactmessages`, `webhookevents`, `systemsettings`: support, provider idempotency, and configuration.

## Transaction guarantees

MongoDB transactions require Atlas or another replica set.

- Checkout reserves stock, records inventory movements, creates the order and payment, removes the cart, and writes the audit event atomically.
- Cancellation releases reserved stock in the same transaction as the order transition.
- Delivery converts reservations into sales and reduces on-hand stock atomically.
- Order transitions are restricted by `src/server/orders/workflow.ts`.
- Product reservation uses an atomic availability expression to prevent overselling under concurrent checkout.

## Authentication and access

- Registration and login use bcrypt password hashes and signed JOSE session tokens in secure, HTTP-only, same-site cookies.
- Session validity is checked against the active MongoDB user and `passwordResetVersion`.
- Account pages require a customer session and filter orders by the authenticated user ID.
- Admin layouts require `ADMIN` or `SUPER_ADMIN`.
- Admin mutation APIs accept an authenticated admin session or `INTERNAL_ADMIN_API_KEY` for trusted server-to-server automation.
- Super Administrator-only lifecycle controls should call dedicated mutation endpoints and always append audit events before deployment.

## Integration behavior

### Cloudinary

The admin product form uses signed, direct browser uploads. The API secret is never sent to the client. Only `apiKey`, timestamp, folder, signature, and cloud name are returned. The resulting secure URL and public ID are validated and persisted to MongoDB.

### Resend

Order creation sends a confirmation when `RESEND_API_KEY` is configured. A queued notification record is created first, then changed to `SENT` or `FAILED` with the provider ID/error.

### Upstash Redis

Login, registration, product reads, checkout, and contact APIs use Redis rate counters when credentials are present. Catalogue categories use short-lived cache entries; MongoDB remains authoritative. In development without Upstash, operations continue without distributed limiting.

## API coverage

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
- `GET|POST /api/products`, `GET|PATCH|DELETE /api/products/[id]`
- `GET|POST /api/categories`
- `GET|PUT /api/cart`
- `GET|POST /api/account/addresses`, `DELETE /api/account/addresses/[id]`
- `GET|PUT /api/account/wishlist`
- `GET|POST /api/orders`, `PATCH /api/orders/[id]/status`
- `POST|DELETE /api/media`, `POST /api/media/signature`
- `POST /api/contact`
- `GET /api/admin/reports/summary`
- `POST /api/admin/administrators`, `PATCH /api/admin/administrators/[id]` (Super Administrator only)
- `GET /api/health`
- `POST /api/payments/webhook` remains disabled until a payment provider and its signature algorithm are selected.

## Deployment checklist

1. Use a strong `JWT_SECRET` and a different `INTERNAL_ADMIN_API_KEY`.
2. Restrict MongoDB Atlas network access and create a least-privilege database user.
3. Configure Cloudinary upload restrictions, allowed formats, maximum dimensions, and account-level quotas.
4. Verify the sending domain in Resend and set `EMAIL_FROM` to that domain.
5. Configure Upstash credentials in the same deployment region where practical.
6. Select a payment provider, verify callbacks over the raw body, persist webhook events idempotently, and only then enable payment callbacks.
7. Add CSRF tokens for high-risk browser mutations and re-authentication for administrator lifecycle changes.
8. Back up MongoDB, protect Cloudinary originals, rotate credentials, and test restoration.
