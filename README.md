# Universal Business Suite

A modular, offline-capable business management platform for small businesses. The initial release focuses on a responsive point-of-sale dashboard, products, sales, customers and cash sessions.

## Product principles
- One organization-aware core with sector-specific modules.
- Mobile, tablet and desktop responsive interfaces.
- Offline-first workflows with explicit sync status.
- Auditable sales and payment records.
- No payment-card data stored by this application.
- Spanish invoicing compliance is a separate, verified release gate; this prototype is not certified for fiscal invoicing.

## Development

Requirements: Node.js 20+.

```bash
npm install
npm run dev
```

## Initial architecture
- `src/`: responsive application shell and local demo domain model.
- `docs/`: architecture, data model and release plan.
- `public/`: PWA manifest and app assets.

The first milestone is a local interactive prototype. Production authentication, PostgreSQL policies, multi-device synchronization, fiscal invoicing and hardware integrations must be implemented and tested before commercial deployment.
