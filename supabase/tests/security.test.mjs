// Runs the migration in an in-memory Postgres (PGlite) with minimal stand-ins
// for Supabase's auth and storage schemas, then checks the security rules.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const A = 'aaaaaaaa-0000-4000-8000-000000000001';
const B = 'bbbbbbbb-0000-4000-8000-000000000002';
const C = 'cccccccc-0000-4000-8000-000000000003';
// On Node 23 the process can go idle and never finish loading the database.
// A running timer keeps the event loop turning until it is ready.
const keepAwake = setInterval(() => {}, 50);
const db = await PGlite.create();
clearInterval(keepAwake);

// Run a query as a signed-in user, or as a visitor when uid is null.
const as = (uid, sql, params = []) =>
  db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [uid ?? '']);
    await tx.exec(`set local role ${uid ? 'authenticated' : 'anon'}`);
    return tx.query(sql, params);
  });

const denied = (promise) => assert.rejects(promise, /row-level security|permission denied/);
const signUp = (id, meta) =>
  db.query('insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)', [
    id,
    `secret-${id.slice(0, 4)}@example.com`,
    meta
  ]);

before(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create schema storage;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;
    create function storage.foldername(name text) returns text[] language sql immutable
      as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    grant usage on schema public, auth, storage to anon, authenticated;
    grant all on storage.objects to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `);
  const dir = new URL('../migrations/', import.meta.url);
  for (const file of (await readdir(dir)).sort()) await db.exec(await readFile(new URL(file, dir), 'utf8'));
  await signUp(A, { full_name: 'Asha', username: 'Asha', birthday: 'Jan 1', location: 'Pune' });
  await signUp(B, { full_name: 'Ben', username: 'ben' });
  await signUp(C, { full_name: 'Chloe', username: 'chloe' });
});

test('new profiles use sign-up details and are otherwise blank', async () => {
  const { rows } = await db.query('select * from profiles where id = any($1) order by username', [[A, B]]);
  assert.equal(rows[0].username, 'asha');
  assert.equal(rows[0].location, 'Pune');
  for (const key of ['avatar_url', 'gender', 'birthday', 'location', 'relationship_status', 'bio']) assert.equal(rows[1][key], null, key);
});

test('duplicate, invalid and missing usernames still create an account without leaking the email', async () => {
  const ids = ['d', 'e', 'f'].map((c) => `${c.repeat(8)}-0000-4000-8000-000000000004`);
  await signUp(ids[0], { full_name: 'Copy', username: 'asha' });
  await signUp(ids[1], { username: '!!' });
  await signUp(ids[2], null);
  const { rows } = await db.query('select username, full_name from profiles where id = any($1)', [ids]);
  assert.equal(new Set(rows.map((r) => r.username)).size, 3);
  for (const r of rows) assert.doesNotMatch(r.username + r.full_name, /secret/);
});

test('users can edit only their own profile', async () => {
  assert.equal((await as(A, "update profiles set bio = 'hi' where id = $1", [A])).affectedRows, 1);
  assert.equal((await as(A, "update profiles set bio = 'hacked' where id = $1", [B])).affectedRows, 0);
});

test('friendships cannot be forced', async () => {
  const insert = 'insert into friendships (user_id_1, user_id_2, status) values ($1, $2, $3)';
  await denied(as(A, insert, [A, B, 'accepted']));
  await denied(as(A, insert, [B, A, 'pending']));
  await as(A, insert, [A, B, 'pending']);
  await assert.rejects(as(B, insert, [B, A, 'pending']), /unique/);
  const accept = "update friendships set status = 'accepted'";
  assert.equal((await as(A, accept)).affectedRows, 0, 'sender cannot accept');
  assert.equal((await as(C, 'select * from friendships')).rows.length, 0, 'request is private');
  await denied(as(B, `${accept}, user_id_1 = '${C}'`));
  assert.equal((await as(B, accept)).affectedRows, 1, 'recipient can accept');
  assert.equal((await as(C, 'select * from friendships')).rows.length, 1);
});

test('private scraps are visible only to sender and receiver', async () => {
  const insert = 'insert into scraps (sender_id, receiver_id, content, is_private) values ($1, $2, $3, $4)';
  await as(A, insert, [A, B, 'secret', true]);
  await as(A, insert, [A, B, 'hello', false]);
  await denied(as(C, insert, [A, B, 'forged', false]));
  const count = async (uid) => (await as(uid, 'select * from scraps')).rows.length;
  assert.deepEqual([await count(A), await count(B), await count(C), await count(null)], [2, 2, 1, 1]);
});

test('private replies stay private and a scrapbook owner can delete what they receive', async () => {
  const insert = 'insert into scraps (sender_id, receiver_id, content, is_private, parent_scrap_id) values ($1, $2, $3, $4, $5)';
  const { rows } = await as(A, 'select id from scraps where is_private');
  await as(B, insert, [B, A, 'private reply', true, rows[0].id]);
  const seen = async (uid) => (await as(uid, "select * from scraps where content = 'private reply'")).rows.length;
  assert.deepEqual([await seen(A), await seen(B), await seen(C), await seen(null)], [1, 1, 0, 0]);
  assert.equal((await as(C, "delete from scraps where content = 'hello'")).affectedRows, 0);
  assert.equal((await as(B, "delete from scraps where content = 'hello'")).affectedRows, 1);
});

test('ratings are private to the voter while averages are public', async () => {
  await as(A, 'insert into ratings (voter_id, target_user_id, trust_score, cool_score, crush_score) values ($1, $2, 3, 2, 1)', [A, B]);
  assert.equal((await as(A, 'select * from ratings')).rows.length, 1);
  assert.equal((await as(B, 'select * from ratings')).rows.length, 0);
  assert.equal((await as(null, 'select * from ratings')).rows.length, 0);
  const { rows } = await as(null, 'select * from profile_rating_averages');
  assert.equal(Number(rows[0].avg_trust), 3);
});

test('community ownership and member counts cannot be faked', async () => {
  await denied(as(A, "insert into communities (name, created_by) values ('x', $1)", [B]));
  await denied(as(A, "insert into communities (name, created_by, member_count) values ('x', $1, 9999)", [A]));
  const { rows } = await as(A, "insert into communities (name, created_by) values ('x', $1) returning id", [A]);
  await denied(as(A, 'update communities set member_count = 9999'));
  await as(B, 'insert into community_members (community_id, user_id) values ($1, $2)', [rows[0].id, B]);
  assert.equal((await db.query('select member_count from communities where id = $1', [rows[0].id])).rows[0].member_count, 1);
});

test('uploads go only to the user’s own folder', async () => {
  const insert = 'insert into storage.objects (bucket_id, name) values ($1, $2)';
  await as(A, insert, ['avatars', `${A}/me.png`]);
  await denied(as(A, insert, ['avatars', `${B}/me.png`]));
  await denied(as(null, insert, ['avatars', `${A}/me.png`]));
  assert.equal((await as(B, 'select * from storage.objects')).rows.length, 0);
});
