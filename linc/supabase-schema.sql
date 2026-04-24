-- ============================================================
-- LINC — Supabase Schema
-- Paste this entire file into Supabase > SQL Editor > Run
-- ============================================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────
-- USERS (extends Supabase auth.users)
-- ─────────────────────────────────────────
create table public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  full_name   text,
  student_id  text unique,
  avatar_url  text,
  is_verified boolean default false,
  created_at  timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────
-- SERVICES
-- ─────────────────────────────────────────
create table public.services (
  id            uuid default uuid_generate_v4() primary key,
  provider_id   uuid references public.profiles(id) on delete cascade,
  title         text not null,
  category      text not null,
  description   text,
  price         text not null,
  express_price text,
  location      text,
  cover_image   text,
  tags          text[],
  is_active     boolean default true,
  rating        numeric(3,2) default 0,
  review_count  int default 0,
  created_at    timestamptz default now()
);

-- ─────────────────────────────────────────
-- TIME SLOTS
-- ─────────────────────────────────────────
create table public.time_slots (
  id          uuid default uuid_generate_v4() primary key,
  service_id  uuid references public.services(id) on delete cascade,
  day         text not null,       -- e.g. 'Mon', 'Tue'
  time        text not null,       -- e.g. '14:00'
  is_available boolean default true,
  created_at  timestamptz default now()
);

-- ─────────────────────────────────────────
-- BOOKINGS
-- ─────────────────────────────────────────
create type booking_status as enum ('upcoming', 'completed', 'cancelled');

create table public.bookings (
  id          uuid default uuid_generate_v4() primary key,
  customer_id uuid references public.profiles(id) on delete cascade,
  service_id  uuid references public.services(id) on delete cascade,
  slot_id     uuid references public.time_slots(id),
  is_express  boolean default false,
  price       text not null,
  status      booking_status default 'upcoming',
  notes       text,
  created_at  timestamptz default now()
);

-- Mark slot unavailable when booked
create or replace function public.handle_booking_created()
returns trigger as $$
begin
  if new.slot_id is not null then
    update public.time_slots set is_available = false where id = new.slot_id;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_booking_created
  after insert on public.bookings
  for each row execute procedure public.handle_booking_created();

-- ─────────────────────────────────────────
-- MESSAGES (real-time)
-- ─────────────────────────────────────────
create table public.messages (
  id          uuid default uuid_generate_v4() primary key,
  booking_id  uuid references public.bookings(id) on delete cascade,
  sender_id   uuid references public.profiles(id) on delete cascade,
  content     text not null,
  is_read     boolean default false,
  created_at  timestamptz default now()
);

-- ─────────────────────────────────────────
-- REVIEWS
-- ─────────────────────────────────────────
create table public.reviews (
  id          uuid default uuid_generate_v4() primary key,
  booking_id  uuid references public.bookings(id) on delete cascade unique,
  reviewer_id uuid references public.profiles(id) on delete cascade,
  service_id  uuid references public.services(id) on delete cascade,
  rating      int check (rating between 1 and 5),
  comment     text,
  created_at  timestamptz default now()
);

-- Update service rating when review is added
create or replace function public.update_service_rating()
returns trigger as $$
begin
  update public.services
  set
    rating = (select avg(rating) from public.reviews where service_id = new.service_id),
    review_count = (select count(*) from public.reviews where service_id = new.service_id)
  where id = new.service_id;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_review_created
  after insert on public.reviews
  for each row execute procedure public.update_service_rating();

-- ─────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ─────────────────────────────────────────
alter table public.profiles  enable row level security;
alter table public.services  enable row level security;
alter table public.time_slots enable row level security;
alter table public.bookings  enable row level security;
alter table public.messages  enable row level security;
alter table public.reviews   enable row level security;

-- Profiles: users can read all, only edit their own
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Services: public read, provider can insert/update/delete
create policy "Services are viewable by everyone" on public.services for select using (true);
create policy "Providers can manage own services" on public.services for all using (auth.uid() = provider_id);

-- Time slots: public read, provider can manage
create policy "Slots are viewable by everyone" on public.time_slots for select using (true);
create policy "Providers can manage own slots" on public.time_slots for all
  using (auth.uid() = (select provider_id from public.services where id = service_id));

-- Bookings: customer and provider can see their own
create policy "Customers can view own bookings" on public.bookings for select
  using (auth.uid() = customer_id);
create policy "Customers can create bookings" on public.bookings for insert
  with check (auth.uid() = customer_id);
create policy "Customers can cancel own bookings" on public.bookings for update
  using (auth.uid() = customer_id);

-- Messages: only participants in the booking
create policy "Booking participants can view messages" on public.messages for select
  using (
    auth.uid() = sender_id or
    auth.uid() = (select customer_id from public.bookings where id = booking_id) or
    auth.uid() = (select provider_id from public.services where id = (select service_id from public.bookings where id = booking_id))
  );
create policy "Participants can send messages" on public.messages for insert
  with check (auth.uid() = sender_id);

-- Reviews: public read, reviewer can insert once
create policy "Reviews are viewable by everyone" on public.reviews for select using (true);
create policy "Customers can leave one review per booking" on public.reviews for insert
  with check (auth.uid() = reviewer_id);

-- ─────────────────────────────────────────
-- REALTIME (enable for messages)
-- ─────────────────────────────────────────
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.bookings;
