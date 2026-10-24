-- Apply in the dedicated simulator Supabase project. All owner operations use RLS.
create table public.projects (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 name text not null check(char_length(name) between 1 and 120), description text,
 document jsonb not null check((document->>'schemaVersion') is not distinct from '1' and jsonb_typeof(document)='object' and octet_length(document::text)<=512000), revision integer not null default 1,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index projects_owner on public.projects(user_id);
create table public.project_versions (id uuid primary key default gen_random_uuid(),project_id uuid not null references public.projects(id) on delete cascade,document jsonb not null check((document->>'schemaVersion') is not distinct from '1' and jsonb_typeof(document)='object' and octet_length(document::text)<=512000),created_at timestamptz not null default now());
create index versions_project on public.project_versions(project_id);
create table public.shared_projects (id uuid primary key default gen_random_uuid(),project_id uuid not null references public.projects(id) on delete cascade,token text unique not null check(token ~ '^[a-f0-9]{48}$'),document jsonb not null check((document->>'schemaVersion') is not distinct from '1' and jsonb_typeof(document)='object' and octet_length(document::text)<=512000),enabled boolean not null default true,created_at timestamptz not null default now(),expires_at timestamptz);
create index shares_project on public.shared_projects(project_id);
alter table public.projects enable row level security;
alter table public.project_versions enable row level security;
alter table public.shared_projects enable row level security;
create policy owner_projects on public.projects for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy owner_versions on public.project_versions for all to authenticated using(exists(select 1 from public.projects p where p.id=project_id and p.user_id=(select auth.uid()))) with check(exists(select 1 from public.projects p where p.id=project_id and p.user_id=(select auth.uid())));
create policy owner_shares on public.shared_projects for all to authenticated using(exists(select 1 from public.projects p where p.id=project_id and p.user_id=(select auth.uid()))) with check(exists(select 1 from public.projects p where p.id=project_id and p.user_id=(select auth.uid())));
grant select,insert,update,delete on public.projects,public.project_versions,public.shared_projects to authenticated;
revoke all on public.projects,public.project_versions,public.shared_projects from anon;
-- Atomic version snapshot and optimistic concurrency under the caller's RLS.
create or replace function public.save_project(project_id uuid,project_document jsonb,expected_revision integer)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare current_row public.projects; result public.projects;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if expected_revision is null or expected_revision<0 then raise exception 'Invalid revision'; end if;
 if project_document is null or octet_length(project_document::text)>512000 or (project_document->>'schemaVersion') is distinct from '1' then raise exception 'Invalid project'; end if;
 select * into current_row from public.projects where id=project_id for update;
 if not found then
  if expected_revision<>0 then raise exception 'Project not found'; end if;
  insert into public.projects(id,user_id,name,description,document) values(project_id,auth.uid(),project_document->'metadata'->>'name',project_document->'metadata'->>'description',project_document) returning * into result;
 else
  if current_row.document=project_document then return jsonb_build_object('id',current_row.id,'revision',current_row.revision); end if;
  if current_row.revision<>expected_revision then raise exception 'Revision conflict'; end if;
  insert into public.project_versions(project_id,document) values(current_row.id,current_row.document);
  update public.projects set document=project_document,name=project_document->'metadata'->>'name',description=project_document->'metadata'->>'description',updated_at=now(),revision=revision+1 where id=project_id returning * into result;
 end if;
 return jsonb_build_object('id',result.id,'revision',result.revision);
end; $$;
revoke all on function public.save_project(uuid,jsonb,integer) from public;
grant execute on function public.save_project(uuid,jsonb,integer) to authenticated;
-- Anonymous access is a token-only, read-only snapshot. No account or project IDs leave this function.
create or replace function public.get_shared_project(share_token text)
returns jsonb language sql stable security definer set search_path='' as $$
 select s.document from public.shared_projects s where s.token=share_token and s.enabled=true and (s.expires_at is null or s.expires_at>now()) and share_token ~ '^[a-f0-9]{48}$' limit 1;
$$;
revoke all on function public.get_shared_project(text) from public;
grant execute on function public.get_shared_project(text) to anon,authenticated;
