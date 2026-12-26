-- =====================================================================
-- ORKIVA EVOLUTION - COMPLETE SUPABASE SQL SCHEMA & MIGRATIONS
-- Nostalgic social network architecture with strict Row Level Security (RLS)
-- =====================================================================

-- 1. Enable UUID Extension
create extension if not exists "uuid-ossp";

-- 2. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null,
  avatar_url text default '/divyaa.jpg',
  tagline text default 'Grateful for good food, great people and big dreams ♥',
  bio text default 'Life is better with good coffee, great food, amazing friends and a little bit of adventure.\n\nLove traveling, capturing little moments, exploring new places, fitness, and all things food.\n\nGrateful for this journey ♥',
  gender text default 'Female',
  birthday text default 'Dec 14',
  location text default 'Houston, TX',
  relationship_status text default 'Single',
  interested_in text default 'Friends',
  looking_for text default 'Friendship',
  interests text[] default array['Travel', 'Food', 'Fitness', 'Photography', 'Music', 'Good conversations', 'Family'],
  is_online boolean default false,
  last_seen timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Profiles indexes
create index if not exists idx_profiles_username on public.profiles(username);
create index if not exists idx_profiles_full_name on public.profiles using gin (to_tsvector('english', full_name));
create index if not exists idx_profiles_location on public.profiles(location);

-- 3. RATINGS TABLE (😊 Trusty, 🧊 Cool, ♥ Crush / Sexy rating 1-3)
create table if not exists public.ratings (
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

create index if not exists idx_ratings_target on public.ratings(target_user_id);

-- 4. FRIENDSHIPS TABLE
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_id_1 uuid not null references public.profiles(id) on delete cascade,
  user_id_2 uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('pending', 'accepted', 'blocked')) default 'pending',
  action_user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint unique_friendship unique (user_id_1, user_id_2),
  constraint no_self_friendship check (user_id_1 != user_id_2)
);

create index if not exists idx_friendships_users on public.friendships(user_id_1, user_id_2, status);

-- 5. SCRAPS TABLE (Classic Orkut Scraps with Parent Scrap Threading)
create table if not exists public.scraps (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  image_url text,
  parent_scrap_id uuid references public.scraps(id) on delete cascade,
  created_at timestamptz default now()
);

create index if not exists idx_scraps_receiver on public.scraps(receiver_id, created_at desc);

-- 6. UPDATES TABLE (Recent Activities feed)
create table if not exists public.updates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_type text not null default 'status',
  content text not null,
  image_url text,
  created_at timestamptz default now()
);

create index if not exists idx_updates_created_at on public.updates(created_at desc);

-- 7. UPDATE LIKES & COMMENTS
create table if not exists public.update_likes (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.updates(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  constraint unique_update_like unique (update_id, user_id)
);

create table if not exists public.update_comments (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.updates(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

create index if not exists idx_update_comments on public.update_comments(update_id, created_at asc);

-- 8. COMMUNITIES & COMMUNITY MEMBERS
create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  icon text not null default '👥',
  description text,
  category text default 'General',
  color text default '#6A42B8',
  member_count int not null default 1,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

create table if not exists public.community_members (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  constraint unique_community_member unique (community_id, user_id)
);

create index if not exists idx_community_members on public.community_members(community_id, user_id);

-- 9. REPORTS TABLE ("Report Abuse" feature)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  created_at timestamptz default now()
);

-- =====================================================================
-- DATABASE FUNCTIONS & TRIGGERS
-- =====================================================================

-- Trigger to increment/decrement community member count
create or replace function public.update_community_member_count()
returns trigger as $$
begin
  if (TG_OP = 'INSERT') then
    update public.communities
    set member_count = member_count + 1
    where id = NEW.community_id;
    return NEW;
  elsif (TG_OP = 'DELETE') then
    update public.communities
    set member_count = greatest(0, member_count - 1)
    where id = OLD.community_id;
    return OLD;
  end if;
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists tr_community_members_count on public.community_members;
create trigger tr_community_members_count
after insert or delete on public.community_members
for each row execute function public.update_community_member_count();

-- Trigger to automatically create a profile on auth.users insert
create or replace function public.handle_new_user()
returns trigger as $$
declare
  raw_name text;
  raw_username text;
begin
  raw_name := coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1));
  raw_username := coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 4));

  insert into public.profiles (
    id,
    username,
    full_name,
    avatar_url,
    tagline,
    bio
  )
  values (
    new.id,
    lower(raw_username),
    raw_name,
    coalesce(new.raw_user_meta_data->>'avatar_url', '/divyaa.jpg'),
    'A new era of meaningful connections ♥',
    'Old friends and new memories. Welcome to my Orkiva profile!'
  )
  on conflict (id) do update
  set updated_at = now();

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- View to compute calculated average ratings per profile
create or replace view public.profile_rating_averages as
select
  target_user_id,
  count(id) as total_votes,
  round(avg(trust_score)::numeric, 1) as avg_trust,
  round(avg(cool_score)::numeric, 1) as avg_cool,
  round(avg(crush_score)::numeric, 1) as avg_crush
from public.ratings
group by target_user_id;

-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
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

-- PROFILES RLS
create policy "Public profiles are readable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- RATINGS RLS
create policy "Ratings are readable by everyone"
  on public.ratings for select
  using (true);

create policy "Authenticated users can rate other profiles"
  on public.ratings for insert
  with check (auth.uid() = voter_id and voter_id != target_user_id);

create policy "Users can update their own rating"
  on public.ratings for update
  using (auth.uid() = voter_id);

create policy "Users can delete their own rating"
  on public.ratings for delete
  using (auth.uid() = voter_id);

-- FRIENDSHIPS RLS
create policy "Friendships are readable by friends or public when accepted"
  on public.friendships for select
  using (auth.uid() in (user_id_1, user_id_2) or status = 'accepted');

create policy "Users can request friendship"
  on public.friendships for insert
  with check (auth.uid() = action_user_id and auth.uid() in (user_id_1, user_id_2));

create policy "Users involved can update friendship status"
  on public.friendships for update
  using (auth.uid() in (user_id_1, user_id_2));

create policy "Users involved can delete friendship"
  on public.friendships for delete
  using (auth.uid() in (user_id_1, user_id_2));

-- SCRAPS RLS (Receiver OR Sender can delete; public readable)
create policy "Scraps are viewable by everyone"
  on public.scraps for select
  using (true);

create policy "Authenticated users can send scraps"
  on public.scraps for insert
  with check (auth.uid() = sender_id);

create policy "Sender OR Receiver can delete scrap"
  on public.scraps for delete
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

-- UPDATES RLS
create policy "Updates are viewable by everyone"
  on public.updates for select
  using (true);

create policy "Users can create their own updates"
  on public.updates for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own updates"
  on public.updates for delete
  using (auth.uid() = user_id);

-- UPDATE LIKES RLS
create policy "Likes are viewable by everyone"
  on public.update_likes for select
  using (true);

create policy "Authenticated users can like updates"
  on public.update_likes for insert
  with check (auth.uid() = user_id);

create policy "Users can unlike updates"
  on public.update_likes for delete
  using (auth.uid() = user_id);

-- UPDATE COMMENTS RLS
create policy "Comments are viewable by everyone"
  on public.update_comments for select
  using (true);

create policy "Authenticated users can comment"
  on public.update_comments for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their comments"
  on public.update_comments for delete
  using (auth.uid() = user_id);

-- COMMUNITIES RLS
create policy "Communities are viewable by everyone"
  on public.communities for select
  using (true);

create policy "Authenticated users can create communities"
  on public.communities for insert
  with check (auth.uid() is not null);

create policy "Community creators can update their community"
  on public.communities for update
  using (auth.uid() = created_by);

-- COMMUNITY MEMBERS RLS
create policy "Community members are viewable by everyone"
  on public.community_members for select
  using (true);

create policy "Authenticated users can join communities"
  on public.community_members for insert
  with check (auth.uid() = user_id);

create policy "Users can leave communities"
  on public.community_members for delete
  using (auth.uid() = user_id);

-- REPORTS RLS
create policy "Users can submit reports"
  on public.reports for insert
  with check (auth.uid() = reporter_id);

create policy "Reporters can view their own submitted reports"
  on public.reports for select
  using (auth.uid() = reporter_id);

-- =====================================================================
-- STORAGE BUCKETS (avatars & photos)
-- =====================================================================

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true), ('photos', 'photos', true)
on conflict (id) do update set public = true;

-- Storage RLS: Public read, authenticated user upload
create policy "Public Access to Avatars"
  on storage.objects for select
  using (bucket_id in ('avatars', 'photos'));

create policy "Authenticated Users can upload Avatars"
  on storage.objects for insert
  with check (bucket_id in ('avatars', 'photos') and auth.role() = 'authenticated');

create policy "Users can update their uploaded avatars"
  on storage.objects for update
  using (bucket_id in ('avatars', 'photos') and auth.uid() = owner);

create policy "Users can delete their uploaded avatars"
  on storage.objects for delete
  using (bucket_id in ('avatars', 'photos') and auth.uid() = owner);

-- =====================================================================
-- SEED DATA (Communities & Initial Demo State)
-- =====================================================================

insert into public.communities (name, icon, description, category, color, member_count)
values
  ('Photography Enthusiasts', '📸', 'Capture life through lenses, golden hours, and creative portraits.', 'Art & Hobbies', '#6A42B8', 1420),
  ('Chai & Coffee Lovers', '☕', 'Pour-overs, artisan beans, masala chai, and warm café vibes.', 'Food & Lifestyle', '#845EC2', 840),
  ('Retro 2000s Nostalgia', '📼', 'Orkut scraps, flip phones, MSN Messenger, and golden internet memories.', 'Culture', '#b83280', 2150),
  ('Tech & Coding Geeks', '💻', 'Open source, web development, indie hackers, and software craft.', 'Technology', '#4B2C85', 960),
  ('Houston & Austin Expats', '🤠', 'Southern food, live music, trails, and meeting new friends in Texas.', 'Local', '#3b82f6', 530),
  ('Books & Philosophy', '📚', 'Deep conversations, timeless literature, and thought-provoking quotes.', 'Intellectual', '#10b981', 410)
on conflict (name) do nothing;
