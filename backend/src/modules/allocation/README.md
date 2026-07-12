# Allocation & Transfer module

**Owner:** _assign teammate_

## Critical rules
- Double allocation → **409** + current holder + transfer CTA
- DB: partial unique index `one_active_allocation_per_asset`
- Transfer: REQUESTED → APPROVED → re-allocate (transaction)
- Return → asset AVAILABLE
- Overdue flags feed dashboard + notifications
