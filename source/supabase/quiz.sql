-- «مسابقة الآيات من الكتاب المقدس»: questions + attempts + leaderboard.
-- Two attempts per question per member; a correct answer earns the question's points.
-- Sample questions at the end are marked (نموذج) for Mina to replace.
create table if not exists public.quiz_questions (id bigint generated always as identity primary key, prompt text not null, options text[], answer text not null, points int not null default 1, created_at timestamptz default now());
create table if not exists public.quiz_attempts (id bigint generated always as identity primary key, question_id bigint not null references public.quiz_questions(id) on delete cascade, user_id uuid not null references public.profiles(id) on delete cascade, tries int not null default 0, correct boolean not null default false, points int not null default 0, updated_at timestamptz default now(), unique(question_id,user_id));
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
create policy quiz_members_read on public.quiz_questions for select to authenticated using (public.is_approved());
create policy quiz_admin_write on public.quiz_questions for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy attempts_read on public.quiz_attempts for select to authenticated using (public.is_approved());
create policy attempts_insert on public.quiz_attempts for insert to authenticated with check (public.is_approved() and user_id = auth.uid());
create policy attempts_update on public.quiz_attempts for update to authenticated using (public.is_approved() and user_id = auth.uid()) with check (public.is_approved() and user_id = auth.uid());
grant select, insert, update, delete on public.quiz_questions to authenticated;
grant select, insert, update on public.quiz_attempts to authenticated;
grant usage, select on all sequences in schema public to authenticated;
-- Leaderboard: approved members only, all-time total, ties broken by who reached the total first.
create or replace function public.quiz_leaderboard() returns table(full_name text, points bigint, first_at timestamptz) language sql security definer set search_path=public stable as $$ select coalesce(p.full_name, split_part(p.email,'@',1)) as full_name, sum(a.points)::bigint as points, min(a.updated_at) filter (where a.correct) as first_at from public.quiz_attempts a join public.profiles p on p.id=a.user_id where public.is_approved() and p.status='approved' group by 1 having sum(a.points)>0 order by points desc, first_at asc $$;
grant execute on function public.quiz_leaderboard() to authenticated;
insert into public.quiz_questions (prompt, options, answer, points) values
 ('(نموذج) أكمل الآية: «الرَّبُّ رَاعِي فَلَا ___ شَيْئًا»', array['يَعُوزُنِي','يَتْرُكُنِي','يَنْسَانِي','يُخْطِئُنِي'], 'يَعُوزُنِي', 1),
 ('(نموذج) مين قال: «أَنَا هُوَ الْكَرْمَةُ وَأَنْتُمُ الأَغْصَانُ»؟', array['المسيح','موسى','داود','إشعياء'], 'المسيح', 1);
