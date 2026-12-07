# Backend setup (Supabase)

## What this adds
The SQL migration in `supabase/schema.sql` creates the first shared PostgreSQL data model for organizations, team membership, branches, products, customer orders, order lines and reservations. Row-level security is enabled and organization membership is checked on the database, not trusted to the browser.

## Apply it
1. Create a Supabase project.
2. Open **SQL Editor** in that project.
3. Paste and run the contents of `supabase/schema.sql`.
4. Keep the project URL and public anon/publishable key private to your deployment configuration. Never put a service-role key in browser code or commit it to GitHub.

## Current limitations
- This migration is not yet applied to a live Supabase project.
- The current web app still uses localStorage and is not connected to this database.
- Account creation, organization bootstrap, public order intake, reservation intake, payment-provider callbacks and synchronization still need application/server code.
- Public visitors deliberately have no direct database write policy. Orders and reservations must go through validated server-side functions/RPCs with rate limiting and spam protection.
- Do not use this prototype as a fiscal invoicing system or as a live payment processor.

## Next implementation sequence
1. Connect Supabase Auth and create the first organization securely.
2. Replace local-only product storage with organization-scoped reads/writes.
3. Add a public business page by slug and read-only public catalog.
4. Add server-validated QR/web orders and reservation requests.
5. Add staff order queue and real-time updates.
6. Integrate online payments only after provider selection and verified webhooks.
