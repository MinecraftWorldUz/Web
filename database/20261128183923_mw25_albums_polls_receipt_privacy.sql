begin;
alter table public.messages add column if not exists album_id uuid;
alter table public.mw_group_messages add column if not exists album_id uuid;
alter table public.world_chat_messages add column if not exists album_id uuid;
alter table public.mw_chat_settings add column if not exists share_read_receipts boolean not null default true;
create policy mw25_dm_read_privacy on public.mw_dm_reads as restrictive for select to authenticated using (reader_id=auth.uid() or not exists(select 1 from public.mw_chat_settings s where s.user_id=reader_id and not s.share_read_receipts));
create table public.mw25_polls (
 id uuid primary key default gen_random_uuid(),group_id uuid not null references public.mw_groups(id) on delete cascade,
 creator_id uuid not null references public.profiles(id) on delete cascade,question text not null check(length(trim(question)) between 1 and 200),
 options text[] not null check(cardinality(options) between 2 and 6),created_at timestamptz not null default now(),
 unique(id,group_id),check(array_position(options,null) is null)
);
alter table public.mw25_polls enable row level security;
revoke all on public.mw25_polls from public,anon,authenticated;
grant select,insert,delete on public.mw25_polls to authenticated;
create policy mw25_poll_read on public.mw25_polls for select to authenticated using (mw_private.is_member(group_id));
create policy mw25_poll_create on public.mw25_polls for insert to authenticated with check (creator_id=auth.uid() and mw_private.is_member(group_id) and not public.is_banned());
create policy mw25_poll_remove on public.mw25_polls for delete to authenticated using (mw_private.is_member(group_id) and (creator_id=auth.uid() or mw_private.is_owner(group_id)));
create table public.mw25_poll_votes(
 poll_id uuid not null,group_id uuid not null, user_id uuid not null references public.profiles(id) on delete cascade,
 choice integer not null check(choice between 1 and 6),primary key(poll_id,user_id),
 foreign key(poll_id,group_id) references public.mw25_polls(id,group_id) on delete cascade
);
alter table public.mw25_poll_votes enable row level security;
revoke all on public.mw25_poll_votes from public,anon,authenticated;
grant select,insert,update,delete on public.mw25_poll_votes to authenticated;
create policy mw25_vote_self_read on public.mw25_poll_votes for select to authenticated using (user_id=auth.uid() and mw_private.is_member(group_id));
create policy mw25_vote_self_insert on public.mw25_poll_votes for insert to authenticated with check (user_id=auth.uid() and mw_private.is_member(group_id) and not public.is_banned() and exists(select 1 from public.mw25_polls p where p.id=poll_id and p.group_id=mw25_poll_votes.group_id and choice<=cardinality(p.options)));
create policy mw25_vote_self_update on public.mw25_poll_votes for update to authenticated using (user_id=auth.uid() and mw_private.is_member(group_id)) with check (user_id=auth.uid() and mw_private.is_member(group_id) and not public.is_banned() and exists(select 1 from public.mw25_polls p where p.id=poll_id and p.group_id=mw25_poll_votes.group_id and choice<=cardinality(p.options)));
create policy mw25_vote_self_delete on public.mw25_poll_votes for delete to authenticated using (user_id=auth.uid() and mw_private.is_member(group_id));
create index mw25_poll_group on public.mw25_polls(group_id,created_at desc);
create or replace function mw_private.mw25_poll_results(g uuid) returns table(poll_id uuid,choice integer,total bigint) language sql stable security definer set search_path='' as $$
select v.poll_id,v.choice,count(*) from public.mw25_poll_votes v where auth.uid() is not null and mw_private.is_member(g) and v.group_id=g group by v.poll_id,v.choice
$$;
revoke all on function mw_private.mw25_poll_results(uuid) from public,anon;
grant execute on function mw_private.mw25_poll_results(uuid) to authenticated;
create or replace function public.mw25_poll_results(g uuid) returns table(poll_id uuid,choice integer,total bigint) language sql stable security invoker set search_path='' as $$select * from mw_private.mw25_poll_results(g)$$;
revoke all on function public.mw25_poll_results(uuid) from public,anon;
grant execute on function public.mw25_poll_results(uuid) to authenticated;
commit;