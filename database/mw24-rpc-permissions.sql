begin;
revoke all on function public.mw24_sessions(),public.mw24_stats(),public.mw24_log(text) from public,anon;
revoke all on function mw_private.mw24_sessions(),mw_private.mw24_stats(),mw_private.mw24_log(text),mw_private.mw24_can_kick(uuid,uuid),mw_private.mw24_can_moderate(uuid) from public,anon;
grant execute on function public.mw24_sessions(),public.mw24_stats(),public.mw24_log(text) to authenticated;
-- Only anonymous aggregate ratings of approved mods; never expose identities or unpublished mod details.
create or replace function public.mw24_rating_summary(p_mod uuid) returns table(average numeric,total bigint) language sql stable security definer set search_path='' as $$
 select round(avg(r.stars),2),count(*) from public.mw24_mod_ratings r join public.mods m on m.id=r.mod_id and m.status='approved' where r.mod_id=p_mod
$$;
revoke all on function public.mw24_rating_summary(uuid) from public,anon,authenticated;
grant execute on function public.mw24_rating_summary(uuid) to anon,authenticated;
commit;