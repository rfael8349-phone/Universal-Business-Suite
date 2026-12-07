# Architecture — Universal Business Suite

## Product boundary
The first milestone is a local-first, responsive business operations prototype. It is not yet a production POS, payment terminal, accounting package or certified invoicing system.

## Layers
1. Experience: responsive PWA interface for phone, tablet and desktop.
2. Domain: organization, branch, user, catalog, customer, sale, sale line, payment, stock movement and cash session.
3. Persistence: local IndexedDB for offline operation; PostgreSQL for shared authoritative records.
4. Synchronization: durable outbox, unique operation IDs, idempotent server writes, conflict policies and retry queue.
5. Integrations: printers, barcode scanners, cash drawers, payment providers and fiscal services behind adapters.

## Tenant isolation
Every business-owned record carries an organization ID. Branch-scoped records also carry a branch ID. The backend must enforce tenant boundaries with database row-level security, not just client-side filters.

## Offline rules
- Local writes are queued with UUIDs and timestamps.
- Retried writes must be idempotent.
- Inventory adjustments are ledger events, not silent overwrites.
- Conflicts in catalog metadata can use version checks; financial events are append-only and must never be silently discarded.
- UI clearly distinguishes local, pending sync, synchronized and failed states.

## Financial and compliance boundaries
- Never store raw card numbers, CVV or payment credentials.
- Card payments are delegated to a certified payment provider/terminal.
- Fiscal invoicing is disabled until the applicable Spanish requirements, including the current RRSIF/VERI*FACTU rules, are implemented and independently validated.
- Maintain audit trails and retention policies appropriate to the applicable law.

## Initial milestone
Interactive local prototype: dashboard, product catalog, local sales cart, local sale records and stock visibility. Authentication, cloud sync, real hardware, payment processing and fiscal invoicing remain future milestones.
