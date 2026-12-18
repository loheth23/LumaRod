-- Private review notes stay on the existing RLS-protected audit trail.
alter table public.audit_logs add column if not exists inspection_note text
    check (length(inspection_note) <= 1000);
