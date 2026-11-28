begin;
create table public.mw3_requests(
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references public.profiles(id) on delete cascade,
 title text not null check (char_length(btrim(title)) between 4 and 100),
 details text not null check(char_length(btrim(details)) between 10 and 500),
 game_version text not null check(char_length(game_version) between 1 and 80),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 support_count integer not null default 0 check(support_count>=0),
 created_at timestamptz not null default now()
);
alter table public.mw3_requests enable row level security;
revoke all on public.mw3_requests from public,anon,authenticated;
grant select on public.mw3_requests to anon,authenticated;
grant insert(author_id,title,details,game_version),update(status),delete on public.mw3_requests to authenticated;
create policy mw3_request_public on public.mw3_requests for select to anon,authenticated using(status='approved' or author_id=(select auth.uid()) or (select public.is_admin()));
create policy mw3_request_insert on public.mw3_requests for insert to authenticated with check(author_id=(select auth.uid()) and not (select public.is_banned()) and status='pending' and support_count=0);
create policy mw3_request_admin on public.mw3_requests for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy mw3_request_delete on public.mw3_requests for delete to authenticated using(author_id=(select auth.uid()) or (select public.is_admin()));
create index mw3_request_status on public.mw3_requests(status,created_at desc);
create index mw3_request_author on public.mw3_requests(author_id,created_at desc);
create function mw_private.mw3_request_limit() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.author_id is distinct from auth.uid() or public.is_banned() then raise exception 'Ruxsat yo‘q';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.author_id::text,37));
 if (select count(*) from public.mw3_requests where author_id=new.author_id and created_at>now()-interval '24 hours')>=3 then raise exception 'Bir kunda 3 ta taklif mumkin';end if;
 return new;
end $$;
revoke all on function mw_private.mw3_request_limit() from public,anon,authenticated;
create trigger mw3_request_limit before insert on public.mw3_requests for each row execute function mw_private.mw3_request_limit();
create table public.mw3_request_votes(
 request_id uuid not null references public.mw3_requests(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 primary key(request_id,user_id)
);
alter table public.mw3_request_votes enable row level security;
revoke all on public.mw3_request_votes from public,anon,authenticated;
grant select,insert,delete on public.mw3_request_votes to authenticated;
create policy mw3_vote_self on public.mw3_request_votes for select to authenticated using(user_id=(select auth.uid()));
create policy mw3_vote_insert on public.mw3_request_votes for insert to authenticated with check(user_id=(select auth.uid()) and not (select public.is_banned()) and exists(select 1 from public.mw3_requests r where r.id=request_id and r.status='approved'));
create policy mw3_vote_delete on public.mw3_request_votes for delete to authenticated using(user_id=(select auth.uid()));
create function mw_private.mw3_vote_count() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then update public.mw3_requests set support_count=support_count+1 where id=new.request_id;return new;
 else update public.mw3_requests set support_count=greatest(0,support_count-1) where id=old.request_id;return old;end if;
end $$;
revoke all on function mw_private.mw3_vote_count() from public,anon,authenticated;
create trigger mw3_vote_count after insert or delete on public.mw3_request_votes for each row execute function mw_private.mw3_vote_count();
create table public.mw3_request_reports(
 request_id uuid not null references public.mw3_requests(id) on delete cascade,
 reporter_id uuid not null references public.profiles(id) on delete cascade,
 reason text not null check(reason in ('spam','abuse','private','other')),
 created_at timestamptz not null default now(),
 primary key(request_id,reporter_id)
);
alter table public.mw3_request_reports enable row level security;
revoke all on public.mw3_request_reports from public,anon,authenticated;
grant select,insert,delete on public.mw3_request_reports to authenticated;
create policy mw3_report_read on public.mw3_request_reports for select to authenticated using(reporter_id=(select auth.uid()) or (select public.is_admin()));
create policy mw3_report_insert on public.mw3_request_reports for insert to authenticated with check(reporter_id=(select auth.uid()) and not (select public.is_banned()) and exists(select 1 from public.mw3_requests r where r.id=request_id and r.status='approved'));
create policy mw3_report_admin_delete on public.mw3_request_reports for delete to authenticated using((select public.is_admin()));
commit;