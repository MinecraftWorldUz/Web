begin;
create table public.mw24_mod_ratings(
 mod_id uuid not null references public.mods(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 stars smallint not null check(stars between 1 and 5),
 updated_at timestamptz not null default now(), primary key(mod_id,user_id));
alter table public.mw24_mod_ratings enable row level security;
revoke all on public.mw24_mod_ratings from public,anon,authenticated;
grant select,insert,update,delete on public.mw24_mod_ratings to authenticated;
create policy mw24_rating_read on public.mw24_mod_ratings for select to authenticated using(user_id=(select auth.uid()));
create policy mw24_rating_insert on public.mw24_mod_ratings for insert to authenticated with check(user_id=(select auth.uid()) and not public.is_banned() and exists(select 1 from public.mods m where m.id=mod_id and m.status='approved'));
create policy mw24_rating_update on public.mw24_mod_ratings for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and not public.is_banned() and exists(select 1 from public.mods m where m.id=mod_id and m.status='approved'));
create policy mw24_rating_delete on public.mw24_mod_ratings for delete to authenticated using(user_id=(select auth.uid()));
create function mw_private.mw24_rating_summary(p_mod uuid) returns table(average numeric,total bigint) language sql stable security definer set search_path='' as $$
 select round(avg(r.stars),2),count(*) from public.mw24_mod_ratings r join public.mods m on m.id=r.mod_id and m.status='approved' where r.mod_id=p_mod
$$;
revoke all on function mw_private.mw24_rating_summary(uuid) from public;
grant execute on function mw_private.mw24_rating_summary(uuid) to anon,authenticated;
create function public.mw24_rating_summary(p_mod uuid) returns table(average numeric,total bigint) language sql stable security invoker set search_path='' as $$select * from mw_private.mw24_rating_summary(p_mod)$$;
revoke all on function public.mw24_rating_summary(uuid) from public;
grant execute on function public.mw24_rating_summary(uuid) to anon,authenticated;

create table public.mw24_group_admins(
 group_id uuid not null, user_id uuid not null, created_at timestamptz not null default now(),
 primary key(group_id,user_id), foreign key(group_id,user_id) references public.mw_group_members(group_id,user_id) on delete cascade);
alter table public.mw24_group_admins enable row level security;
revoke all on public.mw24_group_admins from public,anon,authenticated;
grant select,insert,delete on public.mw24_group_admins to authenticated;
create policy mw24_admins_read on public.mw24_group_admins for select to authenticated using(mw_private.is_member(group_id) or mw_private.is_owner(group_id));
create policy mw24_admins_assign on public.mw24_group_admins for insert to authenticated with check(mw_private.is_owner(group_id) and user_id<>(select auth.uid()) and not public.is_banned());
create policy mw24_admins_remove on public.mw24_group_admins for delete to authenticated using(mw_private.is_owner(group_id));
create function mw_private.mw24_can_kick(gid uuid,target uuid) returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and not public.is_banned() and target<>auth.uid() and exists(select 1 from public.mw24_group_admins a where a.group_id=gid and a.user_id=auth.uid()) and not exists(select 1 from public.mw_groups g where g.id=gid and g.owner_id=target) and not exists(select 1 from public.mw24_group_admins a where a.group_id=gid and a.user_id=target)
$$;
revoke all on function mw_private.mw24_can_kick(uuid,uuid) from public;
grant execute on function mw_private.mw24_can_kick(uuid,uuid) to authenticated;
create policy mw24_member_admin_kick on public.mw_group_members for delete to authenticated using(mw_private.mw24_can_kick(group_id,user_id));
create function mw_private.mw24_can_moderate(gid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and not public.is_banned() and (mw_private.is_owner(gid) or exists(select 1 from public.mw24_group_admins a where a.group_id=gid and a.user_id=auth.uid()))
$$;
revoke all on function mw_private.mw24_can_moderate(uuid) from public;
grant execute on function mw_private.mw24_can_moderate(uuid) to authenticated;
create policy mw24_group_moderation on public.mw_group_messages for delete to authenticated using(not is_join_event and mw_private.mw24_can_moderate(group_id));

create table mw_private.mw24_rate_limits(user_id uuid not null,kind text not null,window_at timestamptz not null,hits int not null,primary key(user_id,kind));
alter table mw_private.mw24_rate_limits enable row level security;
revoke all on mw_private.mw24_rate_limits from public,anon,authenticated;
create function mw_private.mw24_limit() returns trigger language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); n integer; span interval:=interval '10 seconds'; cap integer:=8;
begin
 if uid is null then return new; end if;
 if tg_table_name='mw_group_messages' and (to_jsonb(new)->>'is_join_event')::boolean is true then return new; end if;
 if tg_table_name='reports' then span:=interval '10 minutes';cap:=6;
 elsif tg_table_name='comments' then span:=interval '60 seconds';cap:=6;
 elsif tg_table_name='world_chat_messages' then cap:=5;
 end if;
 insert into mw_private.mw24_rate_limits as l(user_id,kind,window_at,hits) values(uid,tg_table_name,clock_timestamp(),1)
 on conflict(user_id,kind) do update set hits=case when l.window_at<clock_timestamp()-span then 1 else l.hits+1 end,window_at=case when l.window_at<clock_timestamp()-span then clock_timestamp() else l.window_at end returning hits into n;
 if n>cap then raise exception 'Juda tez yuboryapsiz. Biroz kuting.' using errcode='P0001';end if;
 return new;
end $$;
revoke all on function mw_private.mw24_limit() from public,anon,authenticated;
create trigger mw24_rate_dm before insert on public.messages for each row execute function mw_private.mw24_limit();
create trigger mw24_rate_group before insert on public.mw_group_messages for each row execute function mw_private.mw24_limit();
create trigger mw24_rate_world before insert on public.world_chat_messages for each row execute function mw_private.mw24_limit();
create trigger mw24_rate_reports before insert on public.reports for each row execute function mw_private.mw24_limit();
create trigger mw24_rate_comments before insert on public.comments for each row execute function mw_private.mw24_limit();

create function mw_private.mw24_sessions() returns table(session_id uuid,device text,created_at timestamptz,last_active timestamptz,is_current boolean) language sql stable security definer set search_path='' as $$
 select s.id,left(coalesce(s.user_agent,'Noma’lum qurilma'),220),s.created_at,s.updated_at,s.id::text=coalesce(auth.jwt()->>'session_id','') from auth.sessions s where auth.uid() is not null and s.user_id=auth.uid() and (s.not_after is null or s.not_after>now()) order by s.updated_at desc limit 50
$$;
revoke all on function mw_private.mw24_sessions() from public;
grant execute on function mw_private.mw24_sessions() to authenticated;
create function public.mw24_sessions() returns table(session_id uuid,device text,created_at timestamptz,last_active timestamptz,is_current boolean) language sql stable security invoker set search_path='' as $$select * from mw_private.mw24_sessions()$$;
revoke all on function public.mw24_sessions() from public;
grant execute on function public.mw24_sessions() to authenticated;

create table mw_private.mw24_error_counts(day date not null,kind text not null,events bigint not null default 0,primary key(day,kind));
alter table mw_private.mw24_error_counts enable row level security;
revoke all on mw_private.mw24_error_counts from public,anon,authenticated;
create function mw_private.mw24_log(p_kind text) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); n int;
begin
 if uid is null or p_kind not in ('script','promise','resource') then return;end if;
 insert into mw_private.mw24_rate_limits as l(user_id,kind,window_at,hits) values(uid,'error_telemetry',clock_timestamp(),1)
 on conflict(user_id,kind) do update set hits=case when l.window_at<clock_timestamp()-interval '10 minutes' then 1 else least(l.hits+1,100) end,window_at=case when l.window_at<clock_timestamp()-interval '10 minutes' then clock_timestamp() else l.window_at end returning hits into n;
 if n>5 then return;end if;
 insert into mw_private.mw24_error_counts as c(day,kind,events) values(current_date,p_kind,1) on conflict(day,kind) do update set events=c.events+1;
end $$;
revoke all on function mw_private.mw24_log(text) from public;
grant execute on function mw_private.mw24_log(text) to authenticated;
create function public.mw24_log(p_kind text) returns void language sql security invoker set search_path='' as $$select mw_private.mw24_log(p_kind)$$;
revoke all on function public.mw24_log(text) from public;
grant execute on function public.mw24_log(text) to authenticated;
create function mw_private.mw24_stats() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not public.is_admin() then raise exception 'Ruxsat yo‘q' using errcode='42501';end if;
 return jsonb_build_object('users',(select count(*) from public.profiles),'active24h',(select count(*) from public.mw_presence where last_seen_at>now()-interval '24 hours'),'downloads',(select coalesce(sum(downloads_count),0) from public.mods),'mods',(select count(*) from public.mods where status='approved'),'reports',(select count(*) from public.reports where status='pending'),'errors24h',(select coalesce(sum(events),0) from mw_private.mw24_error_counts where day=current_date));
end $$;
revoke all on function mw_private.mw24_stats() from public;
grant execute on function mw_private.mw24_stats() to authenticated;
create function public.mw24_stats() returns jsonb language sql stable security invoker set search_path='' as $$select mw_private.mw24_stats()$$;
revoke all on function public.mw24_stats() from public;
grant execute on function public.mw24_stats() to authenticated;

create function mw_private.mw24_dm_mute_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.kind='message' and exists(select 1 from public.mw_chat_preferences p where p.user_id=new.user_id and p.thread_key='u:'||new.actor_id::text and p.muted) then return null;end if;
 return new;
end $$;
revoke all on function mw_private.mw24_dm_mute_notice() from public,anon,authenticated;
create trigger mw24_dm_mute before insert on public.notifications for each row execute function mw_private.mw24_dm_mute_notice();
commit;
