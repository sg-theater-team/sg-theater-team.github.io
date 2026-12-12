-- Adds the «الآيات من الكتاب المقدس» section: the posts.kind check must accept 'verse'.
-- Run once in the Supabase SQL editor. Reversible: re-add the constraint without 'verse'
-- after deleting any rows with kind='verse'.
alter table public.posts drop constraint if exists posts_kind_check;
alter table public.posts add constraint posts_kind_check
  check (kind in ('rehearsal','script','role','note','verse'));
