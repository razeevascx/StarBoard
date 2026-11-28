BEGIN;

ALTER TABLE public.collections ADD COLUMN IF NOT EXISTS parent_source_id text;
CREATE INDEX IF NOT EXISTS collections_owner_parent_source_idx
  ON public.collections (owner_id, parent_source_id);

COMMIT;
