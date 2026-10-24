import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, afterAll, it, expect } from "vitest";
import { emptyProject } from "@aeternova/schema";

const db = new PGlite();
const alice = "11111111-1111-4111-8111-111111111111";
const bob = "22222222-2222-4222-8222-222222222222";
const id = "33333333-3333-4333-8333-333333333333";
const token = "a".repeat(48);
const doc = emptyProject();
async function login(user: string | null) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
    user || "",
  ]);
  await db.exec(`set role ${user ? "authenticated" : "anon"}`);
}
async function save(document = doc, revision: number | null = 0) {
  return db.query<{ result: { id: string; revision: number } }>(
    "select public.save_project($1,$2::jsonb,$3) as result",
    [id, JSON.stringify(document), revision],
  );
}
beforeAll(async () => {
  // Emulate only Supabase roles/auth.uid; execute the actual migration unchanged.
  await db.exec(`create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
    grant usage on schema auth,public to anon,authenticated;
    grant execute on function auth.uid() to anon,authenticated;
    insert into auth.users values ('${alice}'),('${bob}');`);
  await db.exec(
    readFileSync(
      new URL(
        "../../supabase/migrations/202609280001_simulator.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
}, 30000);
afterAll(async () => {
  await db.close();
});

it("saves atomically, retries idempotently and rejects stale revisions", async () => {
  await login(alice);
  expect((await save()).rows[0].result.revision).toBe(1);
  expect((await save()).rows[0].result.revision).toBe(1);
  const changed = structuredClone(doc);
  changed.metadata.name = "Updated design";
  expect((await save(changed, 1)).rows[0].result.revision).toBe(2);
  expect((await db.query("select * from project_versions")).rows).toHaveLength(
    1,
  );
  await expect(save(doc, 1)).rejects.toThrow("Revision conflict");
  await expect(save(doc, null)).rejects.toThrow("Invalid revision");
  await expect(
    db.query("select public.save_project($1,'{}'::jsonb,2)", [id]),
  ).rejects.toThrow("Invalid project");
});
it("isolates projects, versions and share management between owners", async () => {
  await login(alice);
  await db.query(
    "insert into shared_projects(project_id,token,document) values($1,$2,$3::jsonb)",
    [id, token, JSON.stringify(doc)],
  );
  await login(bob);
  for (const table of ["projects", "project_versions", "shared_projects"])
    expect((await db.query(`select * from ${table}`)).rows).toHaveLength(0);
  expect(
    (await db.query("delete from projects where id=$1 returning id", [id]))
      .rows,
  ).toHaveLength(0);
  await expect(save(doc, 2)).rejects.toThrow("Project not found");
  await expect(
    db.query(
      "insert into project_versions(project_id,document) values($1,$2::jsonb)",
      [id, JSON.stringify(doc)],
    ),
  ).rejects.toThrow(/row-level security/);
});
it("exposes only token snapshots anonymously and enforces revoke and expiry", async () => {
  await login(null);
  await expect(db.query("select * from projects")).rejects.toThrow(
    /permission denied/,
  );
  await expect(db.query("select * from shared_projects")).rejects.toThrow(
    /permission denied/,
  );
  await expect(save()).rejects.toThrow(/permission denied/);
  const read = () =>
    db.query<{ document: unknown }>(
      "select get_shared_project($1) as document",
      [token],
    );
  expect((await read()).rows[0].document).toEqual(doc);
  await login(alice);
  await db.query("update shared_projects set enabled=false where token=$1", [
    token,
  ]);
  await login(null);
  expect((await read()).rows[0].document).toBeNull();
  await login(alice);
  await db.query(
    "update shared_projects set enabled=true,expires_at=now()-interval '1 day' where token=$1",
    [token],
  );
  await login(null);
  expect((await read()).rows[0].document).toBeNull();
});
