# Initial data model

- organizations(id, legal_name, display_name, tax_country, created_at)
- branches(id, organization_id, name, timezone, address, created_at)
- memberships(id, organization_id, user_id, role_id, status)
- roles(id, organization_id, name, permissions)
- customers(id, organization_id, name, email, phone, created_at)
- suppliers(id, organization_id, name, contact_details, created_at)
- products(id, organization_id, sku, name, category_id, price, tax_profile_id, active, version)
- stock_locations(id, organization_id, branch_id, name)
- stock_movements(id, organization_id, branch_id, product_id, quantity_delta, reason, operation_id, created_at)
- sales(id, organization_id, branch_id, receipt_number, status, subtotal, tax_total, total, currency, created_at, created_by)
- sale_items(id, organization_id, sale_id, product_id, description_snapshot, quantity, unit_price, tax_snapshot, line_total)
- payments(id, organization_id, sale_id, provider, method, amount, status, provider_reference, created_at)
- cash_sessions(id, organization_id, branch_id, opened_by, opened_at, opening_amount, closed_at, closing_amount)
- audit_events(id, organization_id, actor_id, entity_type, entity_id, action, metadata, created_at)
- sync_outbox(id, organization_id, device_id, operation_id, entity_type, payload, status, created_at, attempts)

All organization-owned rows must be tenant-scoped. Financial records should be append-only where possible; corrections should be represented by explicit reversal/adjustment events.
