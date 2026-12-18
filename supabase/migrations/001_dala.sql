begin;
create schema if not exists dala_private;
create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 name text not null check(char_length(name) between 1 and 32),
 grade int not null check(grade between 5 and 11),
 role text not null default 'student' check(role in ('student','teacher','admin'))
);
create table public.learning (
 id uuid primary key references public.profiles on delete cascade,
 data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<1000000)
);
create table public.classes (
 id text primary key check(id ~ '^[A-F0-9]{12}$'),
 owner uuid not null references public.profiles on delete cascade,
 name text not null check(char_length(name) between 1 and 50)
);
create table public.memberships (
 class_id text references public.classes on delete cascade,
 student uuid references public.profiles on delete cascade,
 primary key(class_id,student)
);
create table public.materials (
 id uuid primary key, owner uuid not null references public.profiles on delete cascade,
 data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<100000)
);
create table public.assignments (
 id uuid primary key, class_id text not null references public.classes on delete cascade,
 lesson text not null check(char_length(lesson) between 1 and 64), due date not null,
 unique(class_id,lesson)
);
create table public.results (
 student uuid references public.profiles on delete cascade, lesson text check(char_length(lesson) between 1 and 64),
 score int not null check(score between 0 and 100), day date not null default current_date,
 primary key(student,lesson)
);
create index classes_owner on public.classes(owner);
create index memberships_student on public.memberships(student);
create index assignment_topic on public.assignments(lesson);
create index materials_owner on public.materials(owner);
create or replace function dala_private.enroll() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,name,grade) values(new.id,coalesce(nullif(left(new.raw_user_meta_data->>'name',32),''),'Оқушы'),case when new.raw_user_meta_data->>'grade' ~ '^([5-9]|10|11)$' then (new.raw_user_meta_data->>'grade')::int else 5 end);
 return new;
end $$;
create trigger dala_enroll after insert on auth.users for each row execute function dala_private.enroll();
create or replace function dala_private.staff() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role in ('teacher','admin'))
$$;
create or replace function dala_private.teaches(c text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.classes where id=c and owner=auth.uid()) and dala_private.staff()
$$;
create or replace function dala_private.member_of(c text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.memberships where class_id=c and student=auth.uid())
$$;
create or replace function public.join_class(code text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or dala_private.staff() then raise exception 'Access denied'; end if;
 insert into public.memberships(class_id,student) values(upper(trim(code)),auth.uid()) on conflict do nothing;
end $$;
revoke all on function public.join_class(text) from public, anon;
grant execute on function public.join_class(text) to authenticated;
revoke all on all functions in schema dala_private from public;
grant usage on schema dala_private to authenticated;
grant execute on function dala_private.staff(),dala_private.teaches(text),dala_private.member_of(text) to authenticated;
alter table public.profiles enable row level security;
alter table public.learning enable row level security;
alter table public.classes enable row level security;
alter table public.memberships enable row level security;
alter table public.materials enable row level security;
alter table public.assignments enable row level security;
alter table public.results enable row level security;
revoke all on public.profiles,public.learning,public.classes,public.memberships,public.materials,public.assignments,public.results from public,anon,authenticated;
grant select on public.profiles,public.learning,public.classes,public.memberships,public.materials,public.assignments,public.results to authenticated;
grant update(name,grade) on public.profiles to authenticated;
grant insert,update on public.learning,public.classes,public.materials,public.assignments,public.results to authenticated;
create policy profile_read on public.profiles for select using(id=auth.uid() or exists(select 1 from public.memberships m where m.student=profiles.id and dala_private.teaches(m.class_id)));
create policy profile_update on public.profiles for update using(id=auth.uid()) with check(id=auth.uid());
create policy progress_owner on public.learning for all using(id=auth.uid()) with check(id=auth.uid());
create policy class_owner on public.classes for all using(owner=auth.uid() and dala_private.staff()) with check(owner=auth.uid() and dala_private.staff());
create policy class_member on public.classes for select using(dala_private.member_of(id));
create policy roster_read on public.memberships for select using(student=auth.uid() or dala_private.teaches(class_id));
create policy assignment_owner on public.assignments for all using(dala_private.teaches(class_id)) with check(dala_private.teaches(class_id));
create policy assignment_member on public.assignments for select using(dala_private.member_of(class_id));
create policy materials_owner on public.materials for all using(owner=auth.uid() and dala_private.staff()) with check(owner=auth.uid() and dala_private.staff());
create policy materials_assigned on public.materials for select using(exists(select 1 from public.assignments a join public.classes c on a.class_id=c.id where c.owner=materials.owner and a.lesson=materials.id::text and dala_private.member_of(a.class_id)));
create policy results_owner on public.results for all using(student=auth.uid()) with check(student=auth.uid());
create policy assigned_results on public.results for select using(exists(select 1 from public.memberships m join public.assignments a using(class_id) where m.student=results.student and a.lesson=results.lesson and dala_private.teaches(m.class_id)));
commit;
