ALTER TABLE public.collections ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

DROP INDEX IF EXISTS public.collections_manual_owner_name_key;
CREATE UNIQUE INDEX collections_manual_owner_name_key
  ON public.collections (owner_id, name)
  WHERE source_id IS NULL AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS collections_owner_deleted_at_idx
  ON public.collections (owner_id, deleted_at DESC)
  WHERE deleted_at IS NOT NULL;
