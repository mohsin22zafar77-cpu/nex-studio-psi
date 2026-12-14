# NEXUS.STUDIO V4.2 — BusinessOS Commerce & People

## Added
- Public `/careers` board connected to published job posts and application submissions.
- Public `/store` catalogue connected to the `storeProducts` Firestore collection.
- Product browsing by category, product details, optional demo links, and order-request submission.
- Store order records with generated order reference, customer details, requested payment method, and pending-payment state.
- Admin modules for job openings, applications, employees, attendance, leave requests, payroll, store catalogue, store orders, and company assets.
- Store catalogue administration supports draft/published state, slug generation, product description, price/currency, delivery type, image URL and demo URL.
- Public catalogue rules expose only published store products.
- Public order submission is restricted to a pending-payment request. Rules validate the published product and match its current price/currency; only administrators can read or alter orders.
- Public recruitment applications have a constrained create-only schema; candidate records and employee/payroll data remain admin-only.
- Store entry added to primary navigation and footer.

## Important boundaries
- Payment gateway integration is not included. A submitted order is a request, not a paid order. Payment must be separately collected and verified by an administrator.
- Digital file hosting, signed download URLs, license-key automation, refunds, tax invoices, payroll calculations, attendance devices, employee self-service and SaaS tenant isolation remain future increments.
- Generic admin records are operational tracking forms, not a complete HR/payroll or accounting compliance product.
