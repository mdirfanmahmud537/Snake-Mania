-- Snake Mania Premium — migration 025 (owner approved apply 2026-12-20)
-- Client prerequisite DONE: js/leaderboard.js reads display_name from the
-- new view (no user_id), with legacy-shape fallback until this is applied;
-- dashboard toggle syncs profiles.show_on_leaderboard best-effort.
-- Verified on local Postgres fixture 2026-12-20: applies twice
-- (idempotent), 6 species backfilled species_sourced, opt-in defaults
-- false, view = best-per-user+difficulty opt-in only, guard rejects
-- verified results without a trusted session.
--
-- 1) Venom confidence: allow species-level sourced basis and backfill the
--    six seed-008e species. Until this is applied, js/site-stats.js carries
--    the same six slugs as the display fallback.
-- 2) Leaderboard privacy: opt-in column (default false), best result per
--    user+difficulty, display name only, no user_id exposed.
-- 3) Quiz integrity: one verified result per session; a result may only be
--    written when every session question has an answer; admin report view.
--    Suspicious-submission logging inside a raising transaction would roll
--    back, so this migration provides an integrity report instead of a
--    fake log. A durable rejection log needs an Edge Function wrapper.

alter table public.species drop constraint if exists species_venom_basis_check;
alter table public.species add constraint species_venom_basis_check
  check (venom_basis is null or venom_basis in ('family_inferred', 'genus_inferred', 'species_sourced'));

update public.species
set venom_basis = 'species_sourced'
where id in (
  'pseudaspis-cana','brachyophis-revoili','homoroselaps-lacteus',
  'macrelaps-microlepidotus','micrelaps-muelleri','psammodynastes-pulverulentus'
);

alter table public.profiles
  add column if not exists show_on_leaderboard boolean not null default false;

alter table public.quiz_results
  add column if not exists session_id uuid references public.quiz_sessions(id) on delete set null;
create unique index if not exists quiz_results_session_unique_idx
  on public.quiz_results (session_id) where session_id is not null;

create or replace function public.guard_quiz_result_complete()
returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_questions integer;
  v_answers integer;
begin
  if new.session_id is null then
    if new.verified then
      raise exception 'verified quiz result requires a trusted session';
    end if;
    return new;
  end if;
  select count(*) into v_questions from public.quiz_session_questions where session_id = new.session_id;
  select count(*) into v_answers from public.quiz_answers where session_id = new.session_id;
  if v_questions = 0 or v_answers <> v_questions then
    raise exception 'quiz session incomplete: % of % questions answered', v_answers, v_questions;
  end if;
  if new.score > new.total or new.total <> v_questions then
    raise exception 'impossible quiz score/total for session';
  end if;
  return new;
end;
$$;

drop trigger if exists quiz_result_complete_guard on public.quiz_results;
create trigger quiz_result_complete_guard
  before insert or update on public.quiz_results
  for each row execute function public.guard_quiz_result_complete();

revoke all on function public.guard_quiz_result_complete() from public;

drop view if exists public.leaderboard;
create view public.leaderboard with (security_invoker = true) as
select display_name, difficulty, score, total, duration_seconds, created_at
from (
  select
    case when p.is_public and p.show_on_leaderboard then p.display_name else 'Anonymous player' end as display_name,
    q.difficulty, q.score, q.total, q.duration_seconds, q.created_at,
    row_number() over (
      partition by q.user_id, q.difficulty
      order by q.score desc, q.total desc, q.duration_seconds asc nulls last, q.created_at asc
    ) as rn
  from public.quiz_results q
  join public.profiles p on p.id = q.user_id
  where q.verified = true and p.show_on_leaderboard = true
) ranked
where rn = 1;

create or replace view public.quiz_integrity_report with (security_invoker = true) as
select
  (select count(*) from public.quiz_sessions where status = 'active' and expires_at < now()) as expired_active_sessions,
  (select count(*) from public.quiz_results where verified and score > total) as impossible_scores,
  (select count(*) from public.quiz_results where verified and session_id is null) as verified_without_session;

comment on view public.leaderboard is
  'Opt-in only (profiles.show_on_leaderboard), best verified result per user and difficulty, no user_id exposed. Verified means server-scored, not proctored.';

-- complete_quiz_session: 014 body + all-questions-answered guard +
-- session_id written to quiz_results.
create or replace function public.complete_quiz_session(p_session_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
  v_difficulty text;
  v_status text;
  v_expires timestamptz;
  v_created timestamptz;
  v_score integer;
  v_total integer;
  v_duration integer;
  v_answers jsonb;
  v_result uuid;
begin
  if v_user is null then
    raise exception 'complete_quiz_session: sign-in required';
  end if;
  select user_id, difficulty, status, expires_at, created_at
    into v_owner, v_difficulty, v_status, v_expires, v_created
    from public.quiz_sessions where id = p_session_id;
  if not found then
    raise exception 'complete_quiz_session: unknown session';
  end if;
  if v_owner <> v_user then
    raise exception 'complete_quiz_session: session belongs to another user';
  end if;
  -- Concurrency: same lock order as submit_quiz_answer (user, session).
  perform pg_advisory_xact_lock(hashtext('quiz_user:' || v_user::text)::bigint);
  perform pg_advisory_xact_lock(hashtext('quiz_session:' || p_session_id::text)::bigint);
  -- Re-read the mutable state AFTER the locks: the pre-lock read can be
  -- stale — a concurrent complete may have finished while this call
  -- waited for the lock. Without this, two racing completes both see
  -- 'active' and both write a verified quiz_results row (found by
  -- tests/db/quiz_concurrency.sh part (b)). The owner cannot change
  -- (prevent_ownership_change), so only status/expires need re-reading.
  select status, expires_at into v_status, v_expires
    from public.quiz_sessions where id = p_session_id;
  if v_status = 'completed' then
    raise exception 'complete_quiz_session: session already completed (duplicate submission prevented)';
  end if;
  if v_status <> 'active' or now() > v_expires then
    -- NOTE: do NOT update status here — this function raises, and the
    -- update would be rolled back with the exception (same
    -- subtransaction). An earlier version of this function did update
    -- status before raising; the update never persisted, so it was
    -- removed as dead code. Stale sessions are expired by
    -- expire_stale_quiz_sessions() (admin/service role) or lazily by
    -- start_quiz_session(); the expires_at check above is the real
    -- enforcement.
    raise exception 'complete_quiz_session: session expired';
  end if;

  select count(*) filter (where correct) into v_score
    from public.quiz_answers where session_id = p_session_id;
  select count(*) into v_total
    from public.quiz_session_questions where session_id = p_session_id;
  if (select count(*) from public.quiz_answers where session_id = p_session_id) <> v_total then
    raise exception 'complete_quiz_session: all questions must be answered before completion';
  end if;
  v_duration := greatest(0, extract(epoch from (now() - v_created))::integer);
  if v_duration < v_total * 5 then
    raise exception 'complete_quiz_session: completed too quickly (%s for % questions; minimum %s)',
      v_duration, v_total, v_total * 5;
  end if;

  select coalesce(jsonb_agg(
           jsonb_build_object('index', a.question_index, 'kind', q.kind, 'correct', a.correct)
           order by a.question_index), '[]'::jsonb)
    into v_answers
  from public.quiz_answers a
  join public.quiz_session_questions q
    on q.session_id = a.session_id and q.question_index = a.question_index
  where a.session_id = p_session_id;

  insert into public.quiz_results (user_id, difficulty, score, total, verified, duration_seconds, answers, session_id)
  values (v_user, v_difficulty, v_score, v_total, true, v_duration, v_answers, p_session_id)
  returning id into v_result;

  update public.quiz_sessions
    set status = 'completed', completed_at = now(), score = v_score, total = v_total
    where id = p_session_id;

  -- Same server-verifiable achievement awards as the old submit function.
  insert into public.user_achievements (user_id, achievement_id)
  select v_user, a.id from public.achievements a
  where a.criteria is not null
    and a.criteria ->> 'type' = 'verified_quizzes'
    and (select count(*) from public.quiz_results where user_id = v_user and verified)
        >= coalesce((a.criteria ->> 'min')::integer, 1)
  on conflict do nothing;

  insert into public.user_achievements (user_id, achievement_id)
  select v_user, a.id from public.achievements a
  where a.criteria is not null
    and a.criteria ->> 'type' = 'perfect_score'
    and (select count(*) from public.quiz_results
         where user_id = v_user and verified and score = total)
        >= coalesce((a.criteria ->> 'min')::integer, 1)
  on conflict do nothing;

  return jsonb_build_object(
    'score', v_score, 'total', v_total, 'difficulty', v_difficulty,
    'duration_seconds', v_duration, 'result_id', v_result);
end;
$$;

