ALTER TABLE public.collections
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.collections(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS collections_owner_parent_id_idx
  ON public.collections (owner_id, parent_id);
