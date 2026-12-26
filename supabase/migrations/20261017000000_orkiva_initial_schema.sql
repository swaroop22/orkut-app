-- Orkiva initial schema: tables, triggers, row level security and storage.
-- This file is the single source of truth. Run it once on a new Supabase
-- project, either with `supabase db push` or by pasting it in the SQL editor.

-- =====================================================================
-- TABLES
-- =====================================================================

-- Personal fields have no defaults: a new member's profile starts blank.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,30}$'),
  full_name text not null check (char_length(full_name) between 1 and 80),
  avatar_url text check (char_length(avatar_url) <= 500),
  tagline text check (char_length(tagline) <= 200),
  bio text check (char_length(bio) <= 5000),
  gender text check (char_length(gender) <= 50),
  birthday text check (char_length(birthday) <= 50),
  location text check (char_length(location) <= 100),
  relationship_status text check (char_length(relationship_status) <= 50),
  interested_in text check (char_length(interested_in) <= 100),
  looking_for text check (char_length(looking_for) <= 100),
  interests text[] not null default '{}' check (cardinality(interests) <= 50),
  is_online boolean default false,
  last_seen timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_profiles_full_name on public.profiles using gin (to_tsvector('english', full_name));
create index idx_profiles_location on public.profiles(location);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  voter_id uuid not null references public.profiles(id) on delete cascade,
  target_user_id uuid not null references public.profiles(id) on delete cascade,
  trust_score int not null check (trust_score between 1 and 3),
  cool_score int not null check (cool_score between 1 and 3),
  crush_score int not null check (crush_score between 1 and 3),
  created_at timestamptz default now(),
  constraint unique_vote unique (voter_id, target_user_id),
  constraint no_self_vote check (voter_id != target_user_id)
);

create index idx_ratings_target on public.ratings(target_user_id);

-- user_id_1 sends the request, user_id_2 receives it.
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_id_1 uuid not null references public.profiles(id) on delete cascade,
  user_id_2 uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('pending', 'accepted')) default 'pending',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint no_self_friendship check (user_id_1 != user_id_2)
);

-- One row per pair, whichever of the two sent the request.
create unique index unique_friendship_pair
  on public.friendships (least(user_id_1, user_id_2), greatest(user_id_1, user_id_2));
create index idx_friendships_user_1 on public.friendships(user_id_1, status);
create index idx_friendships_user_2 on public.friendships(user_id_2, status);

create table public.scraps (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  image_url text check (char_length(image_url) <= 500),
  is_private boolean not null default false,
  parent_scrap_id uuid references public.scraps(id) on delete cascade,
  created_at timestamptz default now()
);

create index idx_scraps_receiver on public.scraps(receiver_id, created_at desc);

create table public.updates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_type text not null default 'status',
  content text not null check (char_length(content) between 1 and 5000),
  image_url text check (char_length(image_url) <= 500),
  created_at timestamptz default now()
);

create index idx_updates_created_at on public.updates(created_at desc);

create table public.update_likes (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.updates(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  constraint unique_update_like unique (update_id, user_id)
);

create table public.update_comments (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.updates(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz default now()
);

create index idx_update_comments on public.update_comments(update_id, created_at asc);

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  name text unique not null check (char_length(name) between 1 and 80),
  icon text not null default '👥',
  description text check (char_length(description) <= 1000),
  category text default 'General',
  color text default '#6A42B8',
  member_count int not null default 0, -- maintained by a trigger
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

create table public.community_members (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  constraint unique_community_member unique (community_id, user_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 2000),
  created_at timestamptz default now()
);

-- =====================================================================
-- FUNCTIONS, TRIGGERS AND VIEWS
-- =====================================================================

create function public.update_community_member_count()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.communities set member_count = member_count + 1 where id = new.community_id;
  else
    update public.communities set member_count = greatest(0, member_count - 1) where id = old.community_id;
  end if;
  return null;
end;
$$;

create trigger tr_community_members_count
after insert or delete on public.community_members
for each row execute function public.update_community_member_count();

-- Create a profile for every new account. Sign-up metadata is user input, so it
-- is cleaned here. Nothing is derived from the email, which must stay private.
create function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  id_text text := replace(new.id::text, '-', '');
  clean_name text;
  clean_username text;
begin
  clean_name := left(trim(coalesce(meta->>'full_name', meta->>'name', '')), 80);
  if clean_name = '' then
    clean_name := 'New member';
  end if;

  clean_username := left(regexp_replace(lower(coalesce(meta->>'username', '')), '[^a-z0-9_]', '', 'g'), 30);
  if char_length(clean_username) < 3 then
    clean_username := 'member_' || left(id_text, 12);
  elsif exists (select 1 from public.profiles where username = clean_username) then
    clean_username := left(clean_username, 17) || '_' || left(id_text, 12);
  end if;

  insert into public.profiles (id, username, full_name, avatar_url, birthday, location)
  values (
    new.id,
    clean_username,
    clean_name,
    case when char_length(meta->>'avatar_url') <= 500 then meta->>'avatar_url' end,
    nullif(left(trim(meta->>'birthday'), 50), ''),
    nullif(left(trim(meta->>'location'), 100), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Deliberately runs with its owner's rights: members see averages, while the
-- ratings table itself only shows them their own votes.
create view public.profile_rating_averages as
select
  target_user_id,
  count(id) as total_votes,
  round(avg(trust_score)::numeric, 1) as avg_trust,
  round(avg(cool_score)::numeric, 1) as avg_cool,
  round(avg(crush_score)::numeric, 1) as avg_crush
from public.ratings
group by target_user_id;

revoke all on public.profile_rating_averages from anon, authenticated;
grant select on public.profile_rating_averages to anon, authenticated;

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================

alter table public.profiles enable row level security;
alter table public.ratings enable row level security;
alter table public.friendships enable row level security;
alter table public.scraps enable row level security;
alter table public.updates enable row level security;
alter table public.update_likes enable row level security;
alter table public.update_comments enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.reports enable row level security;

-- PROFILES (rows are created only by the sign-up trigger)
create policy "Profiles are readable by everyone"
  on public.profiles for select using (true);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

-- RATINGS (who voted for whom is private to the voter)
create policy "Voters can read their own ratings"
  on public.ratings for select to authenticated
  using (auth.uid() = voter_id);

create policy "Users can rate other profiles"
  on public.ratings for insert to authenticated
  with check (auth.uid() = voter_id);

create policy "Users can update their own rating"
  on public.ratings for update to authenticated
  using (auth.uid() = voter_id) with check (auth.uid() = voter_id);

create policy "Users can delete their own rating"
  on public.ratings for delete to authenticated
  using (auth.uid() = voter_id);

-- FRIENDSHIPS (only the recipient can accept)
create policy "Accepted friendships are public, requests are private"
  on public.friendships for select
  using (status = 'accepted' or auth.uid() in (user_id_1, user_id_2));

create policy "Users can send friend requests"
  on public.friendships for insert to authenticated
  with check (auth.uid() = user_id_1 and status = 'pending');

create policy "Recipients can accept friend requests"
  on public.friendships for update to authenticated
  using (auth.uid() = user_id_2 and status = 'pending')
  with check (auth.uid() = user_id_2 and status = 'accepted');

create policy "Either person can remove a friendship or request"
  on public.friendships for delete to authenticated
  using (auth.uid() in (user_id_1, user_id_2));

-- Without this, a recipient could rewrite who the request came from.
revoke update on public.friendships from anon, authenticated;
grant update (status, updated_at) on public.friendships to authenticated;

-- SCRAPS
create policy "Private scraps are visible only to sender and receiver"
  on public.scraps for select
  using (not is_private or auth.uid() in (sender_id, receiver_id));

create policy "Users can send scraps"
  on public.scraps for insert to authenticated
  with check (auth.uid() = sender_id);

create policy "Sender or receiver can delete a scrap"
  on public.scraps for delete to authenticated
  using (auth.uid() in (sender_id, receiver_id));

-- UPDATES, LIKES AND COMMENTS
create policy "Updates are viewable by everyone"
  on public.updates for select using (true);

create policy "Users can create their own updates"
  on public.updates for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their own updates"
  on public.updates for delete to authenticated
  using (auth.uid() = user_id);

create policy "Likes are viewable by everyone"
  on public.update_likes for select using (true);

create policy "Users can like updates"
  on public.update_likes for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can unlike updates"
  on public.update_likes for delete to authenticated
  using (auth.uid() = user_id);

create policy "Comments are viewable by everyone"
  on public.update_comments for select using (true);

create policy "Users can comment"
  on public.update_comments for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their comments"
  on public.update_comments for delete to authenticated
  using (auth.uid() = user_id);

-- COMMUNITIES
create policy "Communities are viewable by everyone"
  on public.communities for select using (true);

create policy "Users can create communities"
  on public.communities for insert to authenticated
  with check (auth.uid() = created_by);

create policy "Creators can update their community"
  on public.communities for update to authenticated
  using (auth.uid() = created_by) with check (auth.uid() = created_by);

-- member_count is left out, so nobody can set it by hand.
revoke insert, update on public.communities from anon, authenticated;
grant insert (name, icon, description, category, color, created_by) on public.communities to authenticated;
grant update (name, icon, description, category, color) on public.communities to authenticated;

create policy "Community members are viewable by everyone"
  on public.community_members for select using (true);

create policy "Users can join communities"
  on public.community_members for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can leave communities"
  on public.community_members for delete to authenticated
  using (auth.uid() = user_id);

-- REPORTS
create policy "Users can submit reports"
  on public.reports for insert to authenticated
  with check (auth.uid() = reporter_id);

create policy "Reporters can view their own reports"
  on public.reports for select to authenticated
  using (auth.uid() = reporter_id);

-- =====================================================================
-- STORAGE: images only, 5 MB each, in a folder named after the user's id
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public buckets serve files by URL without a select policy; this one only
-- controls listing, so members can list their own folder and nobody else's.
create policy "Users can list their own images"
  on storage.objects for select to authenticated
  using (bucket_id in ('avatars', 'photos') and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can upload to their own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars', 'photos') and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete their own images"
  on storage.objects for delete to authenticated
  using (bucket_id in ('avatars', 'photos') and (storage.foldername(name))[1] = auth.uid()::text);

-- =====================================================================
-- STARTER COMMUNITIES
-- =====================================================================

insert into public.communities (name, icon, description, category, color)
values
  ('Photography Enthusiasts', '📸', 'Capture life through lenses, golden hours, and creative portraits.', 'Art & Hobbies', '#6A42B8'),
  ('Chai & Coffee Lovers', '☕', 'Pour-overs, artisan beans, masala chai, and warm café vibes.', 'Food & Lifestyle', '#845EC2'),
  ('Retro 2000s Nostalgia', '📼', 'Scraps, flip phones, MSN Messenger, and golden internet memories.', 'Culture', '#b83280'),
  ('Tech & Coding Geeks', '💻', 'Open source, web development, indie hackers, and software craft.', 'Technology', '#4B2C85'),
  ('Houston & Austin Expats', '🤠', 'Southern food, live music, trails, and meeting new friends in Texas.', 'Local', '#3b82f6'),
  ('Books & Philosophy', '📚', 'Deep conversations, timeless literature, and thought-provoking quotes.', 'Intellectual', '#10b981')
on conflict (name) do nothing;
