
begin;
update storage.buckets set allowed_mime_types=array(select distinct unnest(allowed_mime_types||array['audio/webm','audio/ogg','audio/mp4'])) where id='mw-chat';
alter table public.mw_chat_settings add column if not exists show_activity boolean not null default false;
alter table public.mw_chat_settings add column if not exists share_typing boolean not null default false;
alter table public.mw_chat_preferences add column if not exists muted_until timestamptz;
alter table public.profiles add column if not exists mw25_cover_path text;
create table if not exists public.mw25_activity (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 last_seen timestamptz not null default now(),
 typing_peer uuid references public.profiles(id) on delete set null,
 typing_until timestamptz
);
alter table public.mw25_activity enable row level security;
revoke all on public.mw25_activity from public,anon,authenticated;
grant select,insert,update,delete on public.mw25_activity to authenticated;
create or replace function mw_private.mw25_contact(p uuid) returns boolean language sql stable security definer set search_path='' as $$
select auth.uid() is not null and p is not null and
exists(select 1 from public.follows where follower_id=auth.uid() and following_id=p) and
exists(select 1 from public.follows where follower_id=p and following_id=auth.uid()) and
not exists(select 1 from public.blocks where (blocker_id=p and blocked_id=auth.uid()) or (blocker_id=auth.uid() and blocked_id=p));
$$;
revoke all on function mw_private.mw25_contact(uuid) from public,anon;
grant execute on function mw_private.mw25_contact(uuid) to authenticated;
create policy mw25_activity_self on public.mw25_activity for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
-- Do not expose typing target or activity data to third parties via the table.
create or replace function mw_private.mw25_activity_read(p uuid) returns jsonb language sql stable security definer set search_path='' as $$
select case when mw_private.mw25_contact(p) then coalesce((select jsonb_build_object('online',s.show_activity and a.last_seen > now()-interval '90 seconds','last_seen',case when s.show_activity then a.last_seen else null end,'typing',s.share_typing and a.typing_peer=auth.uid() and a.typing_until>now()) from public.mw25_activity a join public.mw_chat_settings s on s.user_id=a.user_id where a.user_id=p),'{}'::jsonb) else '{}'::jsonb end
$$;
revoke all on function mw_private.mw25_activity_read(uuid) from public,anon;
grant execute on function mw_private.mw25_activity_read(uuid) to authenticated;
create or replace function public.mw25_activity_read(p uuid) returns jsonb language sql stable security invoker set search_path='' as $$select mw_private.mw25_activity_read(p)$$;
revoke all on function public.mw25_activity_read(uuid) from public,anon;
grant execute on function public.mw25_activity_read(uuid) to authenticated;
create or replace function mw_private.mw25_activity_stamp() returns trigger language plpgsql set search_path='' as $$
begin new.last_seen=now(); if new.typing_peer is not null then new.typing_until=least(coalesce(new.typing_until,now()),now()+interval '8 seconds');else new.typing_until=null;end if;return new;end $$;
create trigger mw25_activity_stamp before insert or update on public.mw25_activity for each row execute function mw_private.mw25_activity_stamp();
create table if not exists public.mw25_mod_history (
 id bigint generated always as identity primary key,mod_id uuid not null references public.mods(id) on delete cascade,
 title text not null,game_version text,recorded_at timestamptz not null default now()
);
alter table public.mw25_mod_history enable row level security;
revoke all on public.mw25_mod_history from public,anon,authenticated;
grant select on public.mw25_mod_history to anon,authenticated;
create policy mw25_history_visible on public.mw25_mod_history for select to anon,authenticated using (exists(select 1 from public.mods m where m.id=mod_id and (m.status='approved' or m.author_id=auth.uid())));
create index if not exists mw25_history_mod on public.mw25_mod_history(mod_id,recorded_at desc);
create or replace function mw_private.mw25_history_record() returns trigger language plpgsql security definer set search_path='' as $$
begin if new.status='approved' then
 if tg_op='INSERT' then insert into public.mw25_mod_history(mod_id,title,game_version) values(new.id,new.title,new.game_version);
 elsif old.status is distinct from new.status or old.title is distinct from new.title or old.game_version is distinct from new.game_version or old.file_path is distinct from new.file_path or old.description is distinct from new.description then insert into public.mw25_mod_history(mod_id,title,game_version) values(new.id,new.title,new.game_version);end if;
 end if;return new;end $$;
create trigger mw25_history_record after insert or update on public.mods for each row execute function mw_private.mw25_history_record();
insert into public.mw25_mod_history(mod_id,title,game_version,recorded_at) select id,title,game_version,coalesce(updated_at,created_at,now()) from public.mods where status='approved';
create or replace function mw_private.mw24_dm_mute_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin if new.kind='message' and exists(select 1 from public.mw_chat_preferences p where p.user_id=new.user_id and p.thread_key='u:'||new.actor_id::text and (p.muted or p.muted_until>now())) then return null;end if;return new;end $$;
create or replace function public.mw_chat_push_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='mw_group_messages' then
 insert into public.notifications(user_id,actor_id,kind,title,body,target_id)
 select m.user_id,new.sender_id,'group_message',g.name,'Guruhda yangi xabar',new.group_id from public.mw_group_members m join public.mw_groups g on g.id=m.group_id
 where m.group_id=new.group_id and m.user_id<>new.sender_id and exists(select 1 from public.mw_push_devices d where d.user_id=m.user_id) and not exists(select 1 from public.mw_chat_preferences p where p.user_id=m.user_id and p.thread_key='g:'||new.group_id::text and (p.muted or p.muted_until>now()));
 elsif tg_table_name='world_chat_messages' then
 insert into public.notifications(user_id,actor_id,kind,title,body)
 select s.user_id,new.author_id,'world_message','Umumiy chat','Umumiy chatda yangi xabar' from public.world_chat_settings s where s.joined and not s.muted and s.user_id<>new.author_id and exists(select 1 from public.mw_push_devices d where d.user_id=s.user_id) and not exists(select 1 from public.mw_chat_preferences p where p.user_id=s.user_id and p.thread_key='world' and (p.muted or p.muted_until>now()));
 end if;return new;end $$;
commit;